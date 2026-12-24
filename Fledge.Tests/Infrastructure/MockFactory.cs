using Fledge.Domain.DTOs.Birds;
using Fledge.Domain.DTOs.OpenStreetMap;
using Fledge.Domain.DTOs.Reserves;
using Fledge.Domain.Enums;
using Fledge.Domain.Interfaces.Helpers.Auth;
using Fledge.Domain.Interfaces.Helpers.Gbif;
using Fledge.Domain.Interfaces.Helpers.OpenStreetMap;
using Fledge.Domain.Interfaces.Helpers.Settings;
using Fledge.Domain.Interfaces.Helpers.Starter;
using Moq;
using NetTopologySuite.Geometries;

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
            mock.Setup(x => x.FindEnvironmentalSettingValue(It.IsAny<EnvironmentalSettingEnum>()))
                .Returns((EnvironmentalSettingEnum key) => settings.GetValueOrDefault(key));
            return mock;
        }

        public static Mock<IUserContextHelper> CreateUserContextHelper(int userId = 1, string username = "testuser")
        {
            var mock = new Mock<IUserContextHelper>();
            mock.Setup(x => x.GetUserId()).Returns(userId);
            mock.Setup(x => x.GetUsername()).Returns(username);
            return mock;
        }

        /// <summary>Lists that aren't given are empty</summary>
        public static Mock<IStarterListHelper> CreateStarterListHelper(
            ListedSpeciesDto[]? species = null, ListedLookalikesDto[]? lookalikes = null, SeasonalSetDto[]? seasonalSets = null, ListedReserveDto[]? reserves = null)
        {
            var mock = new Mock<IStarterListHelper>();
            mock.Setup(x => x.GetSpecies()).Returns(species ?? []);
            mock.Setup(x => x.GetLookalikes()).Returns(lookalikes ?? []);
            mock.Setup(x => x.GetSeasonalSets()).Returns(seasonalSets ?? []);
            mock.Setup(x => x.GetReserves()).Returns(reserves ?? []);
            return mock;
        }

        /// <summary>Answers with whichever of the elements were asked for, as Overpass does</summary>
        public static Mock<IOverpassClient> CreateOverpassClient(params OsmElementDto[] elements)
        {
            var mock = new Mock<IOverpassClient>();
            mock.Setup(x => x.GetElements(It.IsAny<IReadOnlyCollection<string>>()))
                .ReturnsAsync((IReadOnlyCollection<string> references) => [.. elements.Where(element => references.Contains(element.Reference))]);
            mock.Setup(x => x.GetAreasNear(It.IsAny<double>(), It.IsAny<double>())).ReturnsAsync([.. elements]);
            return mock;
        }

        /// <summary>Gives every month the same species counts, and the dataset enough records unless told otherwise</summary>
        public static Mock<IGbifClient> CreateGbifClient(Dictionary<string, int> speciesCounts, Guid datasetKey, int records = 50_000)
        {
            var mock = new Mock<IGbifClient>();
            mock.Setup(x => x.GetDatasetCounts(It.IsAny<Envelope>(), It.IsAny<int>(), It.IsAny<int>()))
                .ReturnsAsync(new Dictionary<Guid, int> { [datasetKey] = records });
            mock.Setup(x => x.GetSpeciesCounts(It.IsAny<Envelope>(), It.IsAny<int>(), It.IsAny<int>(), It.IsAny<int>()))
                .ReturnsAsync(speciesCounts);
            mock.Setup(x => x.GetDatasetTitle(It.IsAny<Guid>())).ReturnsAsync((Guid key) => $"Dataset {key}");
            return mock;
        }
    }
}
