using Fledge.Domain.DTOs.Birds;
using Fledge.Domain.DTOs.Reserves;
using Fledge.Domain.Interfaces.Helpers.Starter;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace Fledge.Domain.Helpers.Starter
{
    public class StarterListHelper : IStarterListHelper
    {
        private static readonly JsonSerializerOptions Options = new(JsonSerializerDefaults.Web) { Converters = { new JsonStringEnumConverter() } };

        public IReadOnlyList<ListedSpeciesDto> GetSpecies()
        {
            return ReadList<ListedSpeciesDto>("species");
        }

        public IReadOnlyList<ListedLookalikesDto> GetLookalikes()
        {
            return ReadList<ListedLookalikesDto>("lookalikes");
        }

        public IReadOnlyList<SeasonalSetDto> GetSeasonalSets()
        {
            return ReadList<SeasonalSetDto>("seasonalSets");
        }

        public IReadOnlyList<ListedReserveDto> GetReserves()
        {
            return ReadList<ListedReserveDto>("reserves");
        }

        private static List<T> ReadList<T>(string name)
        {
            var resourceName = $"Fledge.Domain.Data.Starter.{name}.json";

            using var stream = typeof(StarterListHelper).Assembly.GetManifestResourceStream(resourceName)
                ?? throw new InvalidOperationException($"{resourceName} isn't embedded in the assembly");

            return JsonSerializer.Deserialize<List<T>>(stream, Options)!;
        }
    }
}
