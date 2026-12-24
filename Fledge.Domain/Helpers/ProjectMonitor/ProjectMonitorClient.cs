using Fledge.Domain.Enums;
using Fledge.Domain.Interfaces.Helpers.ProjectMonitor;
using Fledge.Domain.Interfaces.Helpers.Settings;
using Serilog;
using System.Net.Http.Json;

namespace Fledge.Domain.Helpers.ProjectMonitor
{
    /// <summary>
    /// Reports to Project Monitor (https://github.com/Bregann/ProjectMonitor), so its Heartbeat check knows Fledge is running.
    /// Does nothing until the ProjectMonitorApiKey setting is added
    /// </summary>
    public class ProjectMonitorClient(HttpClient httpClient, IEnvironmentalSettingHelper environmentalSettingHelper) : IProjectMonitorClient
    {
        // Reached over the internal Docker network, by its container's name
        private const string ReportUrl = "http://ProjectMonitor:8080/api/report";

        public async Task SendHeartbeat()
        {
            var apiKey = environmentalSettingHelper.FindEnvironmentalSettingValue(EnvironmentalSettingEnum.ProjectMonitorApiKey);

            if (apiKey == null)
            {
                return;
            }

            try
            {
                using var request = new HttpRequestMessage(HttpMethod.Post, ReportUrl)
                {
                    Content = JsonContent.Create(new { values = new Dictionary<string, object>() })
                };
                request.Headers.Add("X-ProjectMonitor-ApiKey", apiKey);

                using var response = await httpClient.SendAsync(request);

                if (!response.IsSuccessStatusCode)
                {
                    Log.Warning($"[ProjectMonitor] Heartbeat rejected with {(int)response.StatusCode}");
                }
            }
            catch (Exception ex)
            {
                Log.Warning($"[ProjectMonitor] Couldn't send heartbeat: {ex.Message}");
            }
        }
    }
}
