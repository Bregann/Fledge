using Fledge.Domain.Database.Context;
using Fledge.Domain.Database.Models;
using Fledge.Domain.Enums;
using Microsoft.AspNetCore.Identity;

namespace Fledge.Tests.Infrastructure
{
    public class TestDatabaseSeedHelper
    {
        public const string TestPassword = "correct-horse";

        /// <summary>A user who can sign in with <see cref="TestPassword"/></summary>
        public static async Task<User> SeedTestUser(AppDbContext context, string username = "testuser", bool isAdmin = false)
        {
            var user = new User
            {
                Username = username,
                Email = $"{username}@example.com",
                PasswordHash = "",
                IsAdmin = isAdmin,
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                LastLoginAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            };
            user.PasswordHash = new PasswordHasher<User>().HashPassword(user, TestPassword);

            context.Users.Add(user);
            await context.SaveChangesAsync();
            return user;
        }

        public static async Task<UserRefreshToken> SeedRefreshToken(AppDbContext context, int userId, string token, DateTime expiresAt, bool isRevoked = false)
        {
            var refreshToken = new UserRefreshToken
            {
                Token = token,
                UserId = userId,
                ExpiresAt = expiresAt,
                IsRevoked = isRevoked
            };

            context.UserRefreshTokens.Add(refreshToken);
            await context.SaveChangesAsync();
            return refreshToken;
        }

        public static async Task SeedEnvironmentalSetting(AppDbContext context, EnvironmentalSettingEnum key, string value)
        {
            context.EnvironmentalSettings.Add(new EnvironmentalSetting
            {
                Key = key.ToString(),
                Value = value
            });

            await context.SaveChangesAsync();
        }
    }
}
