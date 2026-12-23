using Fledge.Domain.Database.Context;
using Microsoft.EntityFrameworkCore;

namespace Fledge.Tests.Infrastructure
{
    /// <summary>
    /// Base class for integration tests that need a real database
    /// Automatically creates and tears down the database for each test
    /// </summary>
    public abstract class DatabaseIntegrationTestBase
    {
        // One for every context in the tests, so they share a connection pool. With two pools, dropping the database for the
        // next test would break the other one's connections
        private static readonly Lazy<DbContextOptions> Options = new(() => new DbContextOptionsBuilder<AppDbContext>()
            .UseNpgsql(TestContainerSetup.ConnectionString, o => o.UseNetTopologySuite())
            .UseLazyLoadingProxies()
            .EnableSensitiveDataLogging()
            .Options);

        protected AppDbContext DbContext { get; private set; } = null!;

        /// <summary>Another context on the test's database, for code that opens its own</summary>
        protected static AppDbContext CreateDbContext()
        {
            return new AppDbContext(Options.Value);
        }

        [SetUp]
        public async Task SetUp()
        {
            DbContext = CreateDbContext();

            // Ensure database is created fresh for each test
            await DbContext.Database.EnsureDeletedAsync();

            // Use MigrateAsync instead of EnsureCreatedAsync to properly configure lazy loading proxies
            await DbContext.Database.MigrateAsync();

            // Custom setup for derived classes
            await CustomSetUp();
        }

        [TearDown]
        public async Task TearDown()
        {
            // Custom teardown for derived classes
            await CustomTearDown();

            await DbContext.DisposeAsync();
        }

        /// <summary>
        /// Override this method to add custom setup logic
        /// </summary>
        protected virtual Task CustomSetUp()
        {
            return Task.CompletedTask;
        }

        /// <summary>
        /// Override this method to add custom teardown logic
        /// </summary>
        protected virtual Task CustomTearDown()
        {
            return Task.CompletedTask;
        }
    }
}
