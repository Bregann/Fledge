using Fledge.Domain.Database.Context;
using Fledge.Domain.Enums;
using Fledge.Domain.Interfaces.Helpers.Settings;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Serilog;

namespace Fledge.Domain.Helpers.Settings
{
    public class EnvironmentalSettingHelper(IServiceProvider serviceProvider) : IEnvironmentalSettingHelper
    {
        private Dictionary<EnvironmentalSettingEnum, string> _environmentalSettings = new();

        public async Task LoadEnvironmentalSettings()
        {
            using (var scope = serviceProvider.CreateScope())
            {
                var dbContext = scope.ServiceProvider.GetRequiredService<AppDbContext>();
                var saved = await dbContext.EnvironmentalSettings.AsNoTracking().ToListAsync();
                var settings = new Dictionary<EnvironmentalSettingEnum, string>();

                foreach (var setting in saved)
                {
                    if (Enum.TryParse<EnvironmentalSettingEnum>(setting.Key, out var key))
                    {
                        settings[key] = setting.Value;
                    }
                    else
                    {
                        // E.g. one that a newer version added, before going back to this one
                        Log.Warning($"[Settings] Ignored {setting.Key}, which this version doesn't know");
                    }
                }

                _environmentalSettings = settings;
            }
        }

        public string GetEnvironmentalSettingValue(EnvironmentalSettingEnum key)
        {
            if (_environmentalSettings.TryGetValue(key, out var value))
            {
                return value;
            }

            throw new KeyNotFoundException($"Environmental setting for key '{key}' was not found.");
        }

        public string? FindEnvironmentalSettingValue(EnvironmentalSettingEnum key)
        {
            return _environmentalSettings.TryGetValue(key, out var value) && !string.IsNullOrWhiteSpace(value) ? value : null;
        }

        public async Task<bool> UpdateEnvironmentalSettingValue(EnvironmentalSettingEnum key, string newValue)
        {
            if (!_environmentalSettings.ContainsKey(key))
            {
                return false;
            }

            using (var scope = serviceProvider.CreateScope())
            {
                var dbContext = scope.ServiceProvider.GetRequiredService<AppDbContext>();
                dbContext.EnvironmentalSettings.Where(x => x.Key == key.ToString()).First().Value = newValue;
                await dbContext.SaveChangesAsync();
            }

            // A new dictionary, because other requests can be reading this one
            _environmentalSettings = new(_environmentalSettings) { [key] = newValue };
            return true;
        }
    }
}
