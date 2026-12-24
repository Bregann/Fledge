using Fledge.Domain.DTOs.Birds;
using Fledge.Domain.DTOs.Reserves;

namespace Fledge.Domain.Interfaces.Helpers.Starter
{
    /// <summary>The lists that come with Fledge, to copy into a new database. Nothing else should read them: the database is what counts</summary>
    public interface IStarterListHelper
    {
        /// <summary>The birds someone could reasonably hope to find in the UK. Lost wanderers from elsewhere aren't on it</summary>
        IReadOnlyList<ListedSpeciesDto> GetSpecies();

        /// <summary>Pairs of birds that are easily mixed up, and how to tell them apart</summary>
        IReadOnlyList<ListedLookalikesDto> GetLookalikes();

        IReadOnlyList<SeasonalSetDto> GetSeasonalSets();

        IReadOnlyList<ListedReserveDto> GetReserves();
    }
}
