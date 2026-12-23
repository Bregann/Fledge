using Fledge.Domain.Database.Context;
using Fledge.Domain.Database.Models;
using Fledge.Domain.DTOs.OpenStreetMap;
using Fledge.Domain.DTOs.Reserves;
using Fledge.Domain.Interfaces.Api.Reserves;
using Fledge.Domain.Interfaces.Helpers.OpenStreetMap;
using Fledge.Domain.Interfaces.Helpers.Reserves;
using Microsoft.EntityFrameworkCore;
using Serilog;

namespace Fledge.Domain.Services.Reserves
{
    public class ReserveImportService(
        AppDbContext context,
        IReserveListHelper reserveListHelper,
        IOverpassClient overpassClient,
        IOsmGeometryHelper osmGeometryHelper) : IReserveImportService
    {
        public async Task ImportReserves()
        {
            await Import(reserveListHelper.GetListedReserves());
        }

        public async Task ImportNewReserves()
        {
            var imported = await context.Reserves.Select(reserve => reserve.OsmReference).ToListAsync();
            await Import([.. reserveListHelper.GetListedReserves().ExceptBy(imported, listed => listed.Osm)]);
        }

        private async Task Import(IReadOnlyList<ListedReserveDto> listedReserves)
        {
            if (listedReserves.Count == 0)
            {
                return;
            }

            var references = listedReserves.Select(listed => listed.Osm).ToList();
            var elements = (await overpassClient.GetElements(references)).ToDictionary(element => element.Reference);
            var reserves = await context.Reserves
                .Where(reserve => references.Contains(reserve.OsmReference))
                .ToDictionaryAsync(reserve => reserve.OsmReference);
            var savedCount = 0;

            foreach (var listed in listedReserves)
            {
                // One that was deleted or broken in OpenStreetMap keeps what it had: anyone can edit the map
                if (!elements.TryGetValue(listed.Osm, out var element) || osmGeometryHelper.GetBoundary(element) is not { } boundary)
                {
                    Log.Warning($"[Reserve Import] No boundary for {listed.Name} ({listed.Osm})");
                    continue;
                }

                var reserve = reserves.GetValueOrDefault(listed.Osm);

                if (reserve == null)
                {
                    reserve = new Reserve
                    {
                        OsmReference = listed.Osm,
                        Name = listed.Name,
                        County = listed.County,
                        Location = boundary.InteriorPoint,
                        Boundary = boundary
                    };
                    context.Reserves.Add(reserve);
                }

                reserve.Name = listed.Name;
                reserve.County = listed.County;
                reserve.Operator = GetTag(element, "operator", 200);
                reserve.Website = GetWebsite(element);
                reserve.Location = boundary.InteriorPoint;
                reserve.Boundary = boundary;
                reserve.AreaHectares = osmGeometryHelper.GetAreaHectares(boundary);
                reserve.ImportedAt = DateTime.UtcNow;
                savedCount++;
            }

            await context.SaveChangesAsync();
            Log.Information($"[Reserve Import] Saved {savedCount} of {listedReserves.Count} reserves");
        }

        private static string? GetTag(OsmElementDto element, string key, int maxLength)
        {
            return element.Tags.TryGetValue(key, out var value) && !string.IsNullOrWhiteSpace(value) && value.Length <= maxLength
                ? value.Trim()
                : null;
        }

        /// <summary>The app opens this as a link and anyone can edit the map, so only a web address will do</summary>
        private static string? GetWebsite(OsmElementDto element)
        {
            var website = GetTag(element, "website", 500) ?? GetTag(element, "contact:website", 500);

            return Uri.TryCreate(website, UriKind.Absolute, out var uri) && (uri.Scheme == Uri.UriSchemeHttps || uri.Scheme == Uri.UriSchemeHttp)
                ? website
                : null;
        }
    }
}
