using Fledge.Domain.Enums;
using Fledge.Domain.Interfaces.Helpers.Auth;
using Fledge.Domain.Interfaces.Helpers.Settings;
using Moq;

namespace Fledge.Tests.Infrastructure
{
    public static class MockFactory
    {
        /// <summary>Settings that aren't in the dictionary throw, as the real helper does</summary>
        public static Mock<IEnvironmentalSettingHelper> CreateEnvironmentalSettingHelper(Dictionary<EnvironmentalSettingEnum, string> settings)
        {
            var mock = new Mock<IEnvironmentalSettingHelper>();
            mock.Setup(x => x.GetEnvironmentalSettingValue(It.IsAny<EnvironmentalSettingEnum>()))
                .Returns((EnvironmentalSettingEnum key) => settings.TryGetValue(key, out var value)
                    ? value
                    : throw new KeyNotFoundException($"Environmental setting for key '{key}' was not found."));
            return mock;
        }

        public static Mock<IUserContextHelper> CreateUserContextHelper(int userId = 1, string username = "testuser")
        {
            var mock = new Mock<IUserContextHelper>();
            mock.Setup(x => x.GetUserId()).Returns(userId);
            mock.Setup(x => x.GetUsername()).Returns(username);
            return mock;
        }
    }
}
