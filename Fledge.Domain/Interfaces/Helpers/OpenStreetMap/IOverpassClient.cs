using Fledge.Domain.DTOs.OpenStreetMap;

namespace Fledge.Domain.Interfaces.Helpers.OpenStreetMap
{
    public interface IOverpassClient
    {
        /// <summary>
        /// The ways and relations with these references ("way/1", "relation/2"), with their shapes. Ones that no longer exist
        /// are left out. Throws when the server fails, so the job is tried again later
        /// </summary>
        Task<List<OsmElementDto>> GetElements(IReadOnlyCollection<string> references);

        /// <summary>The named places around here that could be a reserve: ones this point is in, and ones within a kilometre</summary>
        Task<List<OsmElementDto>> GetAreasNear(double longitude, double latitude);
    }
}
