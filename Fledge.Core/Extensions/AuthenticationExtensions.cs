using Fledge.Core.Controllers;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;

namespace Fledge.Core.Extensions
{
    /// <summary>Signing in with a JWT</summary>
    public static class AuthenticationExtensions
    {
        // HMAC-SHA256 won't sign with less
        private const int MinimumKeyBytes = 32;

        public static IServiceCollection AddFledgeAuthentication(this IServiceCollection services)
        {
            var signingKey = GetSigningKey();

            services.AddAuthorization();
            services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
                .AddJwtBearer(options =>
                {
                    options.TokenValidationParameters = new TokenValidationParameters
                    {
                        ValidateIssuer = true,
                        ValidateAudience = true,
                        ValidateLifetime = true,
                        ValidateIssuerSigningKey = true,
                        ValidIssuer = Environment.GetEnvironmentVariable("JwtValidIssuer"),
                        ValidAudience = Environment.GetEnvironmentVariable("JwtValidAudience"),
                        IssuerSigningKey = new SymmetricSecurityKey(signingKey)
                    };

                    // Android sends "Authorization: Bearer"; the web sends its HttpOnly cookie
                    options.Events = new JwtBearerEvents
                    {
                        OnMessageReceived = context =>
                        {
                            if (string.IsNullOrEmpty(context.Request.Headers.Authorization)
                                && context.Request.Cookies.TryGetValue(AuthController.AccessTokenCookie, out var cookieToken))
                            {
                                context.Token = cookieToken;
                            }

                            return Task.CompletedTask;
                        }
                    };
                });

            return services;
        }

        /// <summary>Stops the API starting without a usable key, rather than failing the first time someone signs in</summary>
        private static byte[] GetSigningKey()
        {
            var key = Encoding.UTF8.GetBytes(Environment.GetEnvironmentVariable("JwtKey") ?? "");

            if (key.Length < MinimumKeyBytes)
            {
                throw new InvalidOperationException($"Set the JwtKey environment variable to a random string of at least {MinimumKeyBytes} characters");
            }

            return key;
        }
    }
}
