using Fledge.Domain.DTOs.OpenStreetMap;
using Fledge.Domain.Interfaces.Helpers.OpenStreetMap;
using System.Globalization;
using System.Net.Http.Json;

namespace Fledge.Domain.Helpers.OpenStreetMap
{
    /// <summary>OpenStreetMap's query API. It's a free shared server, so ask for everything in one request and not often</summary>
    public class OverpassClient(HttpClient httpClient) : IOverpassClient
    {
        private const int NearMetres = 1000;

        // The kinds of place a reserve could be. Whole national parks and landscapes (classes 2 and 5) aren't one
        private const string AreaFilter = """
            [~"^(leisure|natural|landuse|water|place|boundary)$"~"^(nature_reserve|park|wood|wetland|water|heath|scrub|grassland|beach|sand|shingle|cliff|forest|meadow|reservoir|basin|lake|island|islet|protected_area)$"]["protect_class"!~"^(2|5)$"]
            """;

        public async Task<List<OsmElementDto>> GetElements(IReadOnlyCollection<string> references)
        {
            return await Run($"[out:json][timeout:150];({GetIdFilter("way", references)}{GetIdFilter("relation", references)});out geom;");
        }

        public async Task<List<OsmElementDto>> GetAreasNear(double longitude, double latitude)
        {
            var place = string.Create(CultureInfo.InvariantCulture, $"{latitude:F6},{longitude:F6}");

            // is_in finds the areas around the place, however far off their edges are
            return await Run($"""
                [out:json][timeout:25];
                is_in({place})->.here;
                (
                  way(pivot.here)["name"]{AreaFilter};
                  relation(pivot.here)["name"]{AreaFilter};
                  way(around:{NearMetres},{place})["name"]{AreaFilter};
                  relation(around:{NearMetres},{place})["name"]{AreaFilter};
                );
                out geom;
                """);
        }

        private async Task<List<OsmElementDto>> Run(string query)
        {
            using var content = new FormUrlEncodedContent([KeyValuePair.Create("data", query)]);
            using var response = await httpClient.PostAsync("api/interpreter", content);
            response.EnsureSuccessStatusCode();

            var result = await response.Content.ReadFromJsonAsync<OverpassResponseDto>()
                ?? throw new InvalidOperationException("Overpass sent an empty answer");

            if (result.Remark != null)
            {
                throw new InvalidOperationException($"Overpass didn't finish: {result.Remark}");
            }

            return result.Elements;
        }

        private static string GetIdFilter(string type, IReadOnlyCollection<string> references)
        {
            // Parsed as numbers so nothing else can end up in the query
            var ids = references
                .Where(reference => reference.StartsWith($"{type}/"))
                .Select(reference => long.Parse(reference[(type.Length + 1)..]))
                .ToList();

            return ids.Count == 0 ? "" : $"{type}(id:{string.Join(',', ids)});";
        }
    }
}
