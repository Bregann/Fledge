using Fledge.Domain.Database.Context;
using Fledge.Domain.Database.Models;
using Fledge.Domain.DTOs.Reserves;
using Fledge.Domain.Enums;
using Fledge.Domain.Interfaces.Api.Reserves;
using Fledge.Domain.Interfaces.Helpers.OpenStreetMap;
using Fledge.Domain.Interfaces.Helpers.Reserves;
using Fledge.Domain.Interfaces.Helpers.Starter;
using Microsoft.EntityFrameworkCore;
using Serilog;

namespace Fledge.Domain.Services.Reserves
{
    public class ReserveImportService(
        AppDbContext context,
        IStarterListHelper starterListHelper,
        IOverpassClient overpassClient,
        IReserveShapeHelper reserveShapeHelper) : IReserveImportService
    {
        public async Task AddStarterReserves()
        {
            var copied = await context.StarterItems.Where(item => item.List == StarterList.Reserves).Select(item => item.Key).ToListAsync();
            var newReserves = starterListHelper.GetReserves().ExceptBy(copied, GetKey).ToList();

            if (newReserves.Count == 0)
            {
                return;
            }

            // Someone can have added one before it was on the list
            var savedReferences = await context.Reserves.Where(reserve => reserve.OsmReference != null).Select(reserve => reserve.OsmReference!).ToListAsync();
            var alreadySaved = newReserves.Where(listed => listed.Osm != null && savedReferences.Contains(listed.Osm)).ToList();
            alreadySaved.ForEach(MarkAsCopied);

            var circles = newReserves.Where(listed => listed.Osm == null).ToList();
            circles.ForEach(listed => Add(listed, reserveShapeHelper.GetCircle(listed.Longitude!.Value, listed.Latitude!.Value, listed.RadiusKm!.Value)));

            // These need nothing from OpenStreetMap, so keep them even if its server isn't answering
            await context.SaveChangesAsync();

            var outlined = newReserves.Except(alreadySaved).Except(circles).ToList();
            var shapes = await GetShapes([.. outlined.Select(listed => listed.Osm!)]);
            var missing = outlined.Where(listed => !shapes.ContainsKey(listed.Osm!)).ToList();
            outlined.Except(missing).ToList().ForEach(listed => Add(listed, shapes[listed.Osm!]));

            await context.SaveChangesAsync();

            // Not marked as copied, so they're tried again the next time Fledge starts
            missing.ForEach(listed => Log.Warning($"[Reserve Import] No boundary for {listed.Name} ({listed.Osm})"));
            Log.Information($"[Reserve Import] Added {circles.Count + shapes.Count} of {newReserves.Count - alreadySaved.Count} new reserves");
        }

        public async Task RefreshBoundaries()
        {
            var reserves = await context.Reserves.Where(reserve => reserve.OsmReference != null).ToListAsync();
            var shapes = await GetShapes([.. reserves.Select(reserve => reserve.OsmReference!)]);

            foreach (var reserve in reserves)
            {
                // One that was deleted or broken in OpenStreetMap keeps what it had: anyone can edit the map
                if (!shapes.TryGetValue(reserve.OsmReference!, out var shape))
                {
                    Log.Warning($"[Reserve Import] No boundary for {reserve.Name} ({reserve.OsmReference})");
                    continue;
                }

                reserve.Boundary = shape.Boundary;
                reserve.Location = shape.Location;
                reserve.AreaHectares = shape.AreaHectares;
                reserve.Website = shape.Website;
                reserve.ImportedAt = DateTime.UtcNow;
            }

            await context.SaveChangesAsync();
            Log.Information($"[Reserve Import] Refreshed {shapes.Count} of {reserves.Count} boundaries");
        }

        private static string GetKey(ListedReserveDto listed)
        {
            return listed.Osm ?? listed.Name;
        }

        private void MarkAsCopied(ListedReserveDto listed)
        {
            context.StarterItems.Add(new StarterItem { List = StarterList.Reserves, Key = GetKey(listed) });
        }

        private void Add(ListedReserveDto listed, ReserveShapeDto shape)
        {
            context.Reserves.Add(new Reserve
            {
                OsmReference = listed.Osm,
                Name = listed.Name,
                County = listed.County,
                Operator = listed.Operator,
                Website = shape.Website,
                Location = shape.Location,
                Boundary = shape.Boundary,
                AreaHectares = shape.AreaHectares,
                ImportedAt = DateTime.UtcNow
            });
            MarkAsCopied(listed);
        }

        /// <summary>By reference, without any that OpenStreetMap no longer has or can't close</summary>
        private async Task<Dictionary<string, ReserveShapeDto>> GetShapes(IReadOnlyCollection<string> references)
        {
            if (references.Count == 0)
            {
                return [];
            }

            return (await overpassClient.GetElements(references))
                .Select(element => (element.Reference, Shape: reserveShapeHelper.GetShape(element)))
                .Where(found => found.Shape != null)
                .ToDictionary(found => found.Reference, found => found.Shape!);
        }
    }
}
