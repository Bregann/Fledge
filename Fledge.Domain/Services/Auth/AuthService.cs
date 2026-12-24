using Fledge.Domain.Database.Context;
using Fledge.Domain.Database.Models;
using Fledge.Domain.DTOs.Auth.Requests;
using Fledge.Domain.DTOs.Auth.Responses;
using Fledge.Domain.Enums;
using Fledge.Domain.Interfaces.Api.Auth;
using Fledge.Domain.Interfaces.Helpers.Auth;
using Fledge.Domain.Interfaces.Helpers.Settings;
using Fledge.Domain.Results;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Npgsql;
using Serilog;
using System.IdentityModel.Tokens.Jwt;
using System.Net.Mail;
using System.Security.Claims;
using System.Text;
using System.Text.RegularExpressions;

namespace Fledge.Domain.Services.Auth
{
    public partial class AuthService(
        AppDbContext context,
        IUserContextHelper userContextHelper,
        IRefreshTokenHelper refreshTokenHelper,
        IEnvironmentalSettingHelper environmentalSettingHelper) : IAuthService
    {
        public const int MinimumPasswordLength = 8;

        private const int MaximumEmailLength = 254;

        private static readonly PasswordHasher<User> _passwordHasher = new();

        public async Task<Result<LoginUserResponse>> RegisterUser(RegisterUserRequest request)
        {
            var username = Normalise(request.Username);
            var email = Normalise(request.Email);

            // The first person to sign up looks after the server
            var isFirstUser = !await context.Users.AnyAsync();

            if (!isFirstUser && !AreSignUpsOpen())
            {
                return Result.Fail<LoginUserResponse>("This server isn't taking new accounts");
            }

            if (!UsernamePattern().IsMatch(username))
            {
                return Result.Fail<LoginUserResponse>("Usernames are 3 to 30 letters, numbers, dots, dashes or underscores");
            }

            if (email.Length > MaximumEmailLength || !MailAddress.TryCreate(email, out var parsed) || parsed.Address != email)
            {
                return Result.Fail<LoginUserResponse>("That email address doesn't look right");
            }

            if (request.Password.Length < MinimumPasswordLength)
            {
                return Result.Fail<LoginUserResponse>($"Use at least {MinimumPasswordLength} characters for your password");
            }

            if (await context.Users.AnyAsync(x => x.Username == username))
            {
                return Result.ConflictFail<LoginUserResponse>("That username is taken");
            }

            if (await context.Users.AnyAsync(x => x.Email == email))
            {
                return Result.ConflictFail<LoginUserResponse>("There's already an account with that email");
            }

            var now = DateTime.UtcNow;
            var user = new User
            {
                Username = username,
                Email = email,
                PasswordHash = "",
                IsAdmin = isFirstUser,
                CreatedAt = now,
                LastLoginAt = now
            };
            user.PasswordHash = _passwordHasher.HashPassword(user, request.Password);

            context.Users.Add(user);

            try
            {
                await context.SaveChangesAsync();
            }
            catch (DbUpdateException ex) when (ex.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
            {
                // Someone else took the name or email between the checks above and the save
                Log.Information($"[Auth] Two sign-ups clashed on {username}");
                return Result.ConflictFail<LoginUserResponse>("That username or email is taken");
            }

            Log.Information($"[Auth] Created user {username}");

            return Result.Ok(await CreateSession(user));
        }

        public async Task<Result<LoginUserResponse>> LoginUser(LoginUserRequest request)
        {
            var username = Normalise(request.Username);
            var user = await context.Users.FirstOrDefaultAsync(x => x.Username == username);

            if (user == null)
            {
                Log.Information("[Auth] Sign-in rejected: no such user");
                return Result.UnauthorizedFail<LoginUserResponse>("Wrong username or password");
            }

            var verified = _passwordHasher.VerifyHashedPassword(user, user.PasswordHash, request.Password);

            if (verified == PasswordVerificationResult.Failed)
            {
                Log.Information($"[Auth] Sign-in rejected: wrong password for user {user.Id}");
                return Result.UnauthorizedFail<LoginUserResponse>("Wrong username or password");
            }

            // The hasher's settings get stronger between .NET versions
            if (verified == PasswordVerificationResult.SuccessRehashNeeded)
            {
                user.PasswordHash = _passwordHasher.HashPassword(user, request.Password);
            }

            user.LastLoginAt = DateTime.UtcNow;
            await context.SaveChangesAsync();

            Log.Information($"[Auth] {username} signed in");

            return Result.Ok(await CreateSession(user));
        }

        public async Task<Result<LoginUserResponse>> RefreshToken(string userRefreshToken)
        {
            var tokenHash = refreshTokenHelper.Hash(userRefreshToken);
            var refreshToken = await context.UserRefreshTokens.FirstOrDefaultAsync(t => t.TokenHash == tokenHash);

            if (refreshToken == null)
            {
                Log.Warning("[Auth] Refresh rejected: token not found");
                return Result.UnauthorizedFail<LoginUserResponse>("Token not found");
            }

            if (refreshToken.IsRevoked)
            {
                Log.Warning($"[Auth] Refresh rejected: token {refreshToken.Id} already revoked for user {refreshToken.UserId}");
                return Result.UnauthorizedFail<LoginUserResponse>("Refresh token has been revoked");
            }

            if (refreshToken.ExpiresAt < DateTime.UtcNow)
            {
                Log.Warning($"[Auth] Refresh rejected: token {refreshToken.Id} expired for user {refreshToken.UserId}");
                return Result.UnauthorizedFail<LoginUserResponse>("Refresh token expired");
            }

            // Only the tokens before this one stop working. This one lasts until its replacement is used, because until then
            // the device may never have got the replacement: on a weak signal, the answer can be lost on its way back
            await context.UserRefreshTokens
                .Where(t => t.SessionId == refreshToken.SessionId && t.Id < refreshToken.Id)
                .ExecuteUpdateAsync(setters => setters.SetProperty(t => t.IsRevoked, true));

            Log.Information($"[Auth] User {refreshToken.UserId} refreshed with token {refreshToken.Id}");

            return Result.Ok(await CreateTokens(refreshToken.User, refreshToken.SessionId));
        }

        public async Task DeleteUserSession(string userRefreshToken)
        {
            // Signing out with an unknown token is not an error, the client forgets its tokens either way
            var tokenHash = refreshTokenHelper.Hash(userRefreshToken);
            var revoked = await context.UserRefreshTokens
                .Where(t => context.UserRefreshTokens.Any(used => used.TokenHash == tokenHash && used.SessionId == t.SessionId))
                .ExecuteUpdateAsync(setters => setters.SetProperty(t => t.IsRevoked, true));

            if (revoked > 0)
            {
                Log.Information("[Auth] A session signed out");
            }
        }

        public async Task DeleteOldRefreshTokens()
        {
            var now = DateTime.UtcNow;
            var deleted = await context.UserRefreshTokens.Where(t => t.IsRevoked || t.ExpiresAt < now).ExecuteDeleteAsync();

            Log.Information($"[Auth] Deleted {deleted} old refresh tokens");
        }

        public async Task<Result<GetCurrentUserDto>> GetCurrentUser()
        {
            var userId = userContextHelper.GetUserId();
            var user = await context.Users
                .Where(x => x.Id == userId)
                .Select(x => new GetCurrentUserDto { Username = x.Username, IsAdmin = x.IsAdmin })
                .FirstOrDefaultAsync();

            return user == null ? Result.UnauthorizedFail<GetCurrentUserDto>("User not found") : Result.Ok(user);
        }

        /// <summary>Open unless the setting turns them off</summary>
        private bool AreSignUpsOpen()
        {
            var setting = environmentalSettingHelper.FindEnvironmentalSettingValue(EnvironmentalSettingEnum.AllowSignUps);
            return !string.Equals(setting?.Trim(), "false", StringComparison.OrdinalIgnoreCase);
        }

        private static string Normalise(string value) => value.Trim().ToLowerInvariant();

        private Task<LoginUserResponse> CreateSession(User user)
        {
            return CreateTokens(user, Guid.NewGuid());
        }

        private async Task<LoginUserResponse> CreateTokens(User user, Guid sessionId)
        {
            var refreshToken = refreshTokenHelper.CreateToken();

            context.UserRefreshTokens.Add(new UserRefreshToken
            {
                TokenHash = refreshTokenHelper.Hash(refreshToken),
                SessionId = sessionId,
                UserId = user.Id,
                ExpiresAt = DateTime.UtcNow.AddDays(30)
            });

            await context.SaveChangesAsync();

            return new LoginUserResponse
            {
                AccessToken = GenerateJwtToken(user),
                RefreshToken = refreshToken
            };
        }

        private static string GenerateJwtToken(User user)
        {
            var claims = new[]
            {
                new Claim(ClaimTypes.Name, user.Username),
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString())
            };

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(Environment.GetEnvironmentVariable("JwtKey")!));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: Environment.GetEnvironmentVariable("JwtValidIssuer"),
                audience: Environment.GetEnvironmentVariable("JwtValidAudience"),
                claims: claims,
                expires: DateTime.UtcNow.AddHours(1),
                signingCredentials: creds);

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        [GeneratedRegex(@"^[a-z0-9._-]{3,30}\z")]
        private static partial Regex UsernamePattern();
    }
}
