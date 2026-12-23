using Fledge.Domain.DTOs.Birds;

namespace Fledge.Domain.Interfaces.Helpers.Birds
{
    public interface ILookalikeListHelper
    {
        /// <summary>Pairs of birds that are easily mixed up, and how to tell them apart</summary>
        IReadOnlyList<ListedLookalikesDto> GetListedLookalikes();
    }
}
