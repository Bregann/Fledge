using Fledge.Domain.DTOs.Birds;
using Fledge.Domain.Interfaces.Helpers.Birds;
using System.Text.Json;

namespace Fledge.Domain.Helpers.Birds
{
    public class SeasonalSetListHelper : ISeasonalSetListHelper
    {
        private const string ResourceName = "Fledge.Domain.Data.seasonalSets.json";

        private readonly Lazy<IReadOnlyList<SeasonalSetDto>> _sets = new(ReadSets);

        public IReadOnlyList<SeasonalSetDto> GetSeasonalSets()
        {
            return _sets.Value;
        }

        private static List<SeasonalSetDto> ReadSets()
        {
            using var stream = typeof(SeasonalSetListHelper).Assembly.GetManifestResourceStream(ResourceName)
                ?? throw new InvalidOperationException($"{ResourceName} isn't embedded in the assembly");

            return JsonSerializer.Deserialize<List<SeasonalSetDto>>(stream, JsonSerializerOptions.Web)!;
        }
    }
}
