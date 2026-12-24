using Fledge.Domain.Database.Context;
using Fledge.Domain.Database.Models;
using Fledge.Domain.Enums;
using Fledge.Domain.Helpers.Settings;
using Fledge.Tests.Infrastructure;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Fledge.Tests.Helpers.Settings
{
    [TestFixture]
    public class EnvironmentalSettingHelperTests : DatabaseIntegrationTestBase
    {
        private ServiceProvider _serviceProvider = null!;
        private EnvironmentalSettingHelper _environmentalSettingHelper = null!;

        protected override async Task CustomSetUp()
        {
            await TestDatabaseSeedHelper.SeedEnvironmentalSetting(DbContext, EnvironmentalSettingEnum.HangfireUsername, "admin");

            // The helper is a singleton that opens its own scope, so it gets a provider pointing at the test database
            _serviceProvider = new ServiceCollection()
                .AddScoped(_ => CreateDbContext())
                .BuildServiceProvider();

            _environmentalSettingHelper = new EnvironmentalSettingHelper(_serviceProvider);
            await _environmentalSettingHelper.LoadEnvironmentalSettings();
        }

        [TearDown]
        public async Task DisposeServiceProvider()
        {
            await _serviceProvider.DisposeAsync();
        }

        [Test]
        public void GetEnvironmentalSettingValue_WithLoadedSetting_ShouldReturnValue()
        {
            // Act
            var value = _environmentalSettingHelper.GetEnvironmentalSettingValue(EnvironmentalSettingEnum.HangfireUsername);

            // Assert
            Assert.That(value, Is.EqualTo("admin"));
        }

        [Test]
        public void GetEnvironmentalSettingValue_WithMissingSetting_ShouldThrowKeyNotFound()
        {
            // Act & Assert
            Assert.Throws<KeyNotFoundException>(() => _environmentalSettingHelper.GetEnvironmentalSettingValue(EnvironmentalSettingEnum.WebAppUrl));
        }

        [Test]
        public async Task FindEnvironmentalSettingValue_MissingOrBlank_ReturnsNull()
        {
            await TestDatabaseSeedHelper.SeedEnvironmentalSetting(DbContext, EnvironmentalSettingEnum.ClaudeApiKey, " ");
            await _environmentalSettingHelper.LoadEnvironmentalSettings();

            using (Assert.EnterMultipleScope())
            {
                Assert.That(_environmentalSettingHelper.FindEnvironmentalSettingValue(EnvironmentalSettingEnum.HangfireUsername), Is.EqualTo("admin"));
                Assert.That(_environmentalSettingHelper.FindEnvironmentalSettingValue(EnvironmentalSettingEnum.ClaudeApiKey), Is.Null);
                Assert.That(_environmentalSettingHelper.FindEnvironmentalSettingValue(EnvironmentalSettingEnum.ClaudeModel), Is.Null);
            }
        }

        [Test]
        public async Task LoadEnvironmentalSettings_WithAnUnknownSetting_ShouldLoadTheRest()
        {
            // Arrange
            DbContext.EnvironmentalSettings.Add(new EnvironmentalSetting { Key = "FromANewerVersion", Value = "x" });
            await DbContext.SaveChangesAsync();

            // Act
            await _environmentalSettingHelper.LoadEnvironmentalSettings();

            // Assert
            Assert.That(_environmentalSettingHelper.GetEnvironmentalSettingValue(EnvironmentalSettingEnum.HangfireUsername), Is.EqualTo("admin"));
        }

        [Test]
        public async Task UpdateEnvironmentalSettingValue_WithExistingSetting_ShouldPersistAndCache()
        {
            // Act
            var updated = await _environmentalSettingHelper.UpdateEnvironmentalSettingValue(EnvironmentalSettingEnum.HangfireUsername, "ben");

            // Assert
            Assert.That(updated, Is.True);
            Assert.That(_environmentalSettingHelper.GetEnvironmentalSettingValue(EnvironmentalSettingEnum.HangfireUsername), Is.EqualTo("ben"));
            var stored = await DbContext.EnvironmentalSettings.AsNoTracking().SingleAsync(x => x.Key == EnvironmentalSettingEnum.HangfireUsername.ToString());
            Assert.That(stored.Value, Is.EqualTo("ben"));
        }

        [Test]
        public async Task UpdateEnvironmentalSettingValue_WithMissingSetting_ShouldReturnFalse()
        {
            // Act
            var updated = await _environmentalSettingHelper.UpdateEnvironmentalSettingValue(EnvironmentalSettingEnum.WebAppUrl, "key");

            // Assert
            Assert.That(updated, Is.False);
        }
    }
}
