using Fledge.Domain.DTOs.Gbif;
using Fledge.Domain.Interfaces.Helpers.Gbif;
using NetTopologySuite.Geometries;
using System.Globalization;
using System.Net.Http.Json;

namespace Fledge.Domain.Helpers.Gbif
{
    /// <summary>
    /// Bird records from GBIF. It only ever asks for counts, never the records. Make one request at a time (see GbifPacingHandler)
    /// </summary>
    public class GbifClient(HttpClient httpClient) : IGbifClient
    {
        // Birds, in GBIF's own taxonomy. That's asked for by name, as the species keys in species.json only mean something in it
        private const int BirdsKey = 212;
        private const string TaxonomyKey = "d7dddbf4-2cf0-4f39-9b2a-bb099caae36c";

        // More than any area has
        private const int FacetLimit = 1000;

        public async Task<IReadOnlyDictionary<Guid, int>> GetDatasetCounts(Envelope area, int firstYear, int lastYear)
        {
            var counts = await GetCounts(area, firstYear, lastYear, "facet=datasetKey");
            return counts.ToDictionary(count => Guid.Parse(count.Name), count => count.Count);
        }

        public async Task<IReadOnlyDictionary<string, int>> GetSpeciesCounts(Envelope area, int firstYear, int lastYear, int month)
        {
            var counts = await GetCounts(area, firstYear, lastYear, $"month={month}&facet=speciesKey&facet=genusKey");
            return counts.ToDictionary(count => count.Name, count => count.Count);
        }

        public async Task<string> GetDatasetTitle(Guid datasetKey)
        {
            var dataset = await httpClient.GetFromJsonAsync<GbifDatasetDto>($"v1/dataset/{datasetKey}")
                ?? throw new InvalidOperationException("GBIF sent an empty answer");

            return dataset.Title;
        }

        private async Task<List<GbifFacetCountDto>> GetCounts(Envelope area, int firstYear, int lastYear, string query)
        {
            // Records under a non-commercial licence are left out
            var search = await httpClient.GetFromJsonAsync<GbifSearchDto>(
                $"v1/occurrence/search?limit=0&classKey={BirdsKey}&checklistKey={TaxonomyKey}&license=CC0_1_0&license=CC_BY_4_0" +
                $"&occurrenceStatus=PRESENT&year={firstYear},{lastYear}&geometry={Uri.EscapeDataString(GetPolygon(area))}" +
                $"&facetLimit={FacetLimit}&{query}")
                ?? throw new InvalidOperationException("GBIF sent an empty answer");

            return [.. search.Facets.SelectMany(facet => facet.Counts)];
        }

        /// <summary>Anticlockwise, as GBIF reads a clockwise one as everywhere else</summary>
        private static string GetPolygon(Envelope area)
        {
            return string.Create(CultureInfo.InvariantCulture,
                $"POLYGON(({area.MinX:F4} {area.MinY:F4},{area.MaxX:F4} {area.MinY:F4},{area.MaxX:F4} {area.MaxY:F4},{area.MinX:F4} {area.MaxY:F4},{area.MinX:F4} {area.MinY:F4}))");
        }
    }
}
