using Fledge.Domain.Interfaces.Api.Reserves;
using Hangfire;

namespace Fledge.Domain.Helpers.Startup
{
    public class HangfireJobSetup
    {
        public static void SetupRecurringJobs()
        {
            // Boundaries rarely change, and OpenStreetMap's server is shared
            RecurringJob.AddOrUpdate<IReserveImportService>("ImportReserves", service => service.ImportReserves(), Cron.Monthly(1, 4));
        }
    }
}
