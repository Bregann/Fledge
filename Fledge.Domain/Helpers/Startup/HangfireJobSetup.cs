using Fledge.Domain.Interfaces.Api.Auth;
using Fledge.Domain.Interfaces.Api.Birds;
using Fledge.Domain.Interfaces.Api.Photos;
using Fledge.Domain.Interfaces.Api.Reserves;
using Fledge.Domain.Interfaces.Helpers.ProjectMonitor;
using Hangfire;

namespace Fledge.Domain.Helpers.Startup
{
    public class HangfireJobSetup
    {
        public static void SetupRecurringJobs()
        {
            // Boundaries rarely change, and OpenStreetMap's server is shared
            RecurringJob.AddOrUpdate<IReserveImportService>("ImportReserves", service => service.RefreshBoundaries(), Cron.Monthly(1, 4));

            // Only makes the lists that are missing or over a month old, so most days there's nothing to do
            RecurringJob.AddOrUpdate<IBirdListImportService>("ImportBirdLists", service => service.ImportBirdLists(), Cron.Daily(3));

            RecurringJob.AddOrUpdate<IPhotoService>("DeleteUnusedPhotoFiles", service => service.DeleteUnusedFiles(), Cron.Daily(2));

            RecurringJob.AddOrUpdate<IAuthService>("DeleteOldRefreshTokens", service => service.DeleteOldRefreshTokens(), Cron.Daily(1));

            RecurringJob.AddOrUpdate<IProjectMonitorClient>("ProjectMonitorHeartbeat", client => client.SendHeartbeat(), Cron.Minutely);
        }
    }
}
