using NetTopologySuite.Geometries;

namespace Fledge.Domain.Interfaces.Helpers.Gbif
{
    public interface IGbifClient
    {
        /// <summary>How many bird records each dataset has in the area, by dataset key</summary>
        Task<IReadOnlyDictionary<Guid, int>> GetDatasetCounts(Envelope area, int firstYear, int lastYear);

        /// <summary>How many records each species and each genus has in the area in one month of the year, by its key</summary>
        Task<IReadOnlyDictionary<string, int>> GetSpeciesCounts(Envelope area, int firstYear, int lastYear, int month);

        Task<string> GetDatasetTitle(Guid datasetKey);
    }
}
