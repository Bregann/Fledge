using Fledge.Domain.DTOs.Birds;

namespace Fledge.Domain.Interfaces.Helpers.Birds
{
    public interface IBirdListHelper
    {
        /// <summary>Turns a place's records into its bird list</summary>
        /// <param name="monthlyCounts">Records by GBIF species key, for each month with January first</param>
        List<BirdListEntryDto> CreateBirdList(IReadOnlyList<IReadOnlyDictionary<string, int>> monthlyCounts);
    }
}
