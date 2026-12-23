using Fledge.Domain.DTOs.OpenStreetMap;
using Fledge.Domain.Interfaces.Helpers.OpenStreetMap;
using System.Net.Http.Json;

namespace Fledge.Domain.Helpers.OpenStreetMap
{
    /// <summary>OpenStreetMap's query API. It's a free shared server, so ask for everything in one request and not often</summary>
    public class OverpassClient(HttpClient httpClient) : IOverpassClient
    {
        public async Task<List<OsmElementDto>> GetElements(IReadOnlyCollection<string> references)
        {
            var query = $"[out:json][timeout:150];({GetIdFilter("way", references)}{GetIdFilter("relation", references)});out tags geom;";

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
