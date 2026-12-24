using Fledge.Domain.Database.Context;
using Fledge.Domain.Database.Models;
using Fledge.Domain.Enums;
using Fledge.Domain.Helpers.Auth;
using Microsoft.AspNetCore.Identity;
using NetTopologySuite.Geometries;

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

        /// <summary>A token in a session of its own, unless it's given one</summary>
        public static async Task<UserRefreshToken> SeedRefreshToken(AppDbContext context, int userId, string token, DateTime expiresAt, bool isRevoked = false, Guid? sessionId = null)
        {
            var refreshToken = new UserRefreshToken
            {
                TokenHash = new RefreshTokenHelper().Hash(token),
                SessionId = sessionId ?? Guid.NewGuid(),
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

        /// <summary>A square reserve, about 1.1 km from top to bottom, with its bottom left corner at the given place</summary>
        public static async Task<Reserve> SeedReserve(
            AppDbContext context, string name = "Test Marsh", string? osmReference = "way/1", double longitude = 0, double latitude = 52)
        {
            var factory = new GeometryFactory(new PrecisionModel(), 4326);
            var boundary = factory.CreateMultiPolygon([(Polygon)factory.ToGeometry(new Envelope(longitude, longitude + 0.01, latitude, latitude + 0.01))]);

            var reserve = new Reserve
            {
                OsmReference = osmReference,
                Name = name,
                County = "Norfolk",
                Operator = "RSPB",
                Website = "https://example.com/marsh",
                Location = boundary.InteriorPoint,
                Boundary = boundary,
                AreaHectares = 76,
                ImportedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            };

            await context.Reserves.AddAsync(reserve);
            await context.SaveChangesAsync();
            return reserve;
        }

        public static async Task<Species> SeedSpecies(AppDbContext context, string code = "robin", string name = "Robin")
        {
            var species = new Species
            {
                Code = code,
                Name = name,
                ScientificName = "Erithacus rubecula",
                GbifKey = $"key-{code}",
                Tip = "Orange-red face and breast",
                Description = "A plump, upright brown bird.",
                Sound = "Thin, trickling song"
            };

            context.Species.Add(species);
            await context.SaveChangesAsync();
            return species;
        }

        /// <summary>Puts a bird on a reserve's list, reported equally often in every month</summary>
        public static async Task<ReserveSpecies> SeedReserveSpecies(
            AppDbContext context, int reserveId, int speciesId, bool isRegular = true, int frequency = 50)
        {
            var reserveSpecies = new ReserveSpecies
            {
                ReserveId = reserveId,
                SpeciesId = speciesId,
                IsRegular = isRegular,
                MonthlyFrequency = [.. Enumerable.Repeat(frequency, 12)]
            };

            context.ReserveSpecies.Add(reserveSpecies);
            await context.SaveChangesAsync();
            return reserveSpecies;
        }
    }
}
