using Fledge.Domain.DTOs.Birds;
using Fledge.Domain.Interfaces.Helpers.Birds;
using System.Text.Json;

namespace Fledge.Domain.Helpers.Birds
{
    public class LookalikeListHelper : ILookalikeListHelper
    {
        private const string ResourceName = "Fledge.Domain.Data.lookalikes.json";

        private readonly Lazy<IReadOnlyList<ListedLookalikesDto>> _lookalikes = new(ReadLookalikes);

        public IReadOnlyList<ListedLookalikesDto> GetListedLookalikes()
        {
            return _lookalikes.Value;
        }

        private static List<ListedLookalikesDto> ReadLookalikes()
        {
            using var stream = typeof(LookalikeListHelper).Assembly.GetManifestResourceStream(ResourceName)
                ?? throw new InvalidOperationException($"{ResourceName} isn't embedded in the assembly");

            return JsonSerializer.Deserialize<List<ListedLookalikesDto>>(stream, JsonSerializerOptions.Web)!;
        }
    }
}
