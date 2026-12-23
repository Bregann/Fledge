using Fledge.Domain.Database.Context;
using Fledge.Domain.Database.Models;
using Fledge.Domain.Enums;

namespace Fledge.Domain.Helpers.Startup
{
    /// <summary>
    /// Debug only seed data. Users aren't seeded: create an account in the app, and the first one is the admin.
    /// </summary>
    public class DatabaseSeedHelper
    {
        public static async Task SeedDatabase(AppDbContext context)
        {
            await AddSetting(context, EnvironmentalSettingEnum.HangfireUsername, "admin");
            await AddSetting(context, EnvironmentalSettingEnum.HangfirePassword, "password");

            // The Expo web dev server
            await AddSetting(context, EnvironmentalSettingEnum.WebAppUrl, "http://localhost:8081");

            await AddSetting(context, EnvironmentalSettingEnum.OverpassUrl, "https://overpass-api.de/");

            await context.SaveChangesAsync();
        }

        private static async Task AddSetting(AppDbContext context, EnvironmentalSettingEnum key, string value)
        {
            await context.EnvironmentalSettings.AddAsync(new EnvironmentalSetting { Key = key.ToString(), Value = value });
        }
    }
}
