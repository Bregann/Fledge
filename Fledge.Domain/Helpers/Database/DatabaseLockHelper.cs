using Fledge.Domain.Database.Context;
using Fledge.Domain.Interfaces.Helpers.Database;
using Microsoft.EntityFrameworkCore;

namespace Fledge.Domain.Helpers.Database
{
    /// <summary>
    /// Locks held by a Postgres connection. They last as long as the work does, and go with the connection if the server stops.
    /// Hangfire's own locks count as abandoned after ten minutes, which is too soon for the long imports
    /// </summary>
    public class DatabaseLockHelper(AppDbContext context) : IDatabaseLockHelper
    {
        public async Task<bool> TryRunAlone(string lockName, Func<Task> work)
        {
            // Held open, because the lock belongs to this connection
            await context.Database.OpenConnectionAsync();

            try
            {
                if (!await context.Database.SqlQuery<bool>($"""SELECT pg_try_advisory_lock(hashtext({lockName})) AS "Value" """).SingleAsync())
                {
                    return false;
                }

                try
                {
                    await work();
                    return true;
                }
                finally
                {
                    await context.Database.ExecuteSqlAsync($"SELECT pg_advisory_unlock(hashtext({lockName}))");
                }
            }
            finally
            {
                await context.Database.CloseConnectionAsync();
            }
        }
    }
}
