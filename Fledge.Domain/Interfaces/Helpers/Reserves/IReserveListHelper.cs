using Fledge.Domain.DTOs.Reserves;

namespace Fledge.Domain.Interfaces.Helpers.Reserves
{
    public interface IReserveListHelper
    {
        /// <summary>The hand-picked reserves. OpenStreetMap has far more, but many aren't places to go birdwatching</summary>
        IReadOnlyList<ListedReserveDto> GetListedReserves();
    }
}
