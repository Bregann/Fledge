using Fledge.Domain.DTOs.Birds;

namespace Fledge.Domain.Interfaces.Helpers.Birds
{
    public interface ISpeciesListHelper
    {
        /// <summary>The birds someone could reasonably hope to find in the UK. Lost wanderers from elsewhere aren't on it</summary>
        IReadOnlyList<ListedSpeciesDto> GetListedSpecies();
    }
}
