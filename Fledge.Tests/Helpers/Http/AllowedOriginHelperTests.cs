using Fledge.Domain.Enums;
using Fledge.Domain.Helpers.Http;
using Fledge.Tests.Infrastructure;

namespace Fledge.Tests.Helpers.Http
{
    [TestFixture]
    public class AllowedOriginHelperTests
    {
        private static AllowedOriginHelper CreateHelper(string? webAppUrl)
        {
            var settings = new Dictionary<EnvironmentalSettingEnum, string>();

            if (webAppUrl != null)
            {
                settings[EnvironmentalSettingEnum.WebAppUrl] = webAppUrl;
            }

            return new AllowedOriginHelper(MockFactory.CreateEnvironmentalSettingHelper(settings).Object);
        }

        [Test]
        public void IsAllowedOrigin_WhenOriginIsTheWebApp_ShouldReturnTrue()
        {
            // Arrange
            var helper = CreateHelper("https://fledge.example.com");

            // Act
            var allowed = helper.IsAllowedOrigin("https://fledge.example.com");

            // Assert
            Assert.That(allowed, Is.True);
        }

        [Test]
        public void IsAllowedOrigin_WhenSettingHasPathAndDifferentCase_ShouldStillMatchTheOrigin()
        {
            // Arrange
            var helper = CreateHelper(" https://Fledge.Example.com/ ");

            // Act
            var allowed = helper.IsAllowedOrigin("https://fledge.example.com");

            // Assert
            Assert.That(allowed, Is.True);
        }

        [Test]
        public void IsAllowedOrigin_WhenSettingListsSeveral_ShouldAllowEach()
        {
            // Arrange
            var helper = CreateHelper("https://fledge.example.com, http://localhost:8081");

            // Act
            var web = helper.IsAllowedOrigin("https://fledge.example.com");
            var dev = helper.IsAllowedOrigin("http://localhost:8081");

            // Assert
            Assert.That(web, Is.True);
            Assert.That(dev, Is.True);
        }

        [TestCase("https://evil.example.com")]
        [TestCase("http://fledge.example.com")]
        [TestCase("https://fledge.example.com:8443")]
        [TestCase("https://fledge.example.com.evil.com")]
        [TestCase("null")]
        [TestCase("")]
        public void IsAllowedOrigin_WhenOriginIsAnythingElse_ShouldReturnFalse(string origin)
        {
            // Arrange
            var helper = CreateHelper("https://fledge.example.com");

            // Act
            var allowed = helper.IsAllowedOrigin(origin);

            // Assert
            Assert.That(allowed, Is.False);
        }

        [Test]
        public void EnsureConfigured_WhenSettingHasAUrl_ShouldNotThrow()
        {
            // Arrange
            var helper = CreateHelper("https://fledge.example.com");

            // Act / Assert
            Assert.DoesNotThrow(helper.EnsureConfigured);
        }

        [TestCase("")]
        [TestCase("not a url")]
        public void EnsureConfigured_WhenSettingHasNoUrl_ShouldThrow(string webAppUrl)
        {
            // Arrange
            var helper = CreateHelper(webAppUrl);

            // Act / Assert
            Assert.Throws<InvalidOperationException>(helper.EnsureConfigured);
        }

        [Test]
        public void EnsureConfigured_WhenSettingIsMissing_ShouldThrow()
        {
            // Arrange
            var helper = CreateHelper(null);

            // Act / Assert
            Assert.Throws<KeyNotFoundException>(helper.EnsureConfigured);
        }
    }
}
