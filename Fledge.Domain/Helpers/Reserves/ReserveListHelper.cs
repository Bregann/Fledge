using Fledge.Domain.DTOs.Reserves;
using Fledge.Domain.Interfaces.Helpers.Reserves;
using System.Text.Json;

namespace Fledge.Domain.Helpers.Reserves
{
    public class ReserveListHelper : IReserveListHelper
    {
        private const string ResourceName = "Fledge.Domain.Data.reserves.json";

        public IReadOnlyList<ListedReserveDto> GetListedReserves()
        {
            using var stream = typeof(ReserveListHelper).Assembly.GetManifestResourceStream(ResourceName)
                ?? throw new InvalidOperationException($"{ResourceName} isn't embedded in the assembly");

            return JsonSerializer.Deserialize<List<ListedReserveDto>>(stream, JsonSerializerOptions.Web)!;
        }
    }
}
