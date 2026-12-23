using Fledge.Domain.DTOs.Birds;

namespace Fledge.Domain.Interfaces.Helpers.Birds
{
    public interface ISeasonalSetListHelper
    {
        IReadOnlyList<SeasonalSetDto> GetSeasonalSets();
    }
}
