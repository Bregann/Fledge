using Fledge.Domain.Enums;

namespace Fledge.Domain.Interfaces.Helpers.Settings
{
    public interface IEnvironmentalSettingHelper
    {
        Task LoadEnvironmentalSettings();
        string GetEnvironmentalSettingValue(EnvironmentalSettingEnum key);

        /// <summary>For an optional setting: null when it's missing or blank</summary>
        string? FindEnvironmentalSettingValue(EnvironmentalSettingEnum key);

        Task<bool> UpdateEnvironmentalSettingValue(EnvironmentalSettingEnum key, string newValue);
    }
}
