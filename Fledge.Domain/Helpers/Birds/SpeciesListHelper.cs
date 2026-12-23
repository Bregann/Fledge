using Fledge.Domain.DTOs.Birds;
using Fledge.Domain.Interfaces.Helpers.Birds;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace Fledge.Domain.Helpers.Birds
{
    public class SpeciesListHelper : ISpeciesListHelper
    {
        private const string ResourceName = "Fledge.Domain.Data.species.json";

        private static readonly JsonSerializerOptions Options = new(JsonSerializerDefaults.Web) { Converters = { new JsonStringEnumConverter() } };

        private readonly Lazy<IReadOnlyList<ListedSpeciesDto>> _species = new(ReadSpecies);

        public IReadOnlyList<ListedSpeciesDto> GetListedSpecies()
        {
            return _species.Value;
        }

        private static List<ListedSpeciesDto> ReadSpecies()
        {
            using var stream = typeof(SpeciesListHelper).Assembly.GetManifestResourceStream(ResourceName)
                ?? throw new InvalidOperationException($"{ResourceName} isn't embedded in the assembly");

            return JsonSerializer.Deserialize<List<ListedSpeciesDto>>(stream, Options)!;
        }
    }
}
