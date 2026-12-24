using Fledge.Domain.Database.Context;
using Fledge.Domain.Database.Models;
using Fledge.Domain.DTOs.OpenStreetMap;
using Fledge.Domain.DTOs.Reserves;
using Fledge.Domain.DTOs.Reserves.Requests;
using Fledge.Domain.DTOs.Reserves.Responses;
using Fledge.Domain.Interfaces.Api.Reserves;
using Fledge.Domain.Interfaces.Helpers.Auth;
using Fledge.Domain.Interfaces.Helpers.OpenStreetMap;
using Fledge.Domain.Interfaces.Helpers.Reserves;
using Fledge.Domain.Results;
using Microsoft.EntityFrameworkCore;
using NetTopologySuite.Geometries;
using Serilog;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace Fledge.Domain.Services.Reserves
{
    public partial class ReserveEditService(
        AppDbContext context,
        IUserContextHelper userContextHelper,
        IOverpassClient overpassClient,
        IReserveShapeHelper reserveShapeHelper) : IReserveEditService
    {
        private const int LongestName = 100;
        private const int LongestCounty = 60;
        private const int LongestOperator = 200;

        private const double SmallestRadiusKm = 0.1;
        private const double LargestRadiusKm = 5;

        private const int MostAreas = 20;

        // Bigger than any reserve in the UK that's one place to visit. It keeps out whole mountain ranges
        private const double LargestAreaHectares = 20_000;

        // The app gives up after a minute
        private static readonly TimeSpan LongestWait = TimeSpan.FromSeconds(45);

        private const string NatureReserve = "Nature reserve";

        /// <summary>What to call the kinds of area OverpassClient asks for</summary>
        private static readonly Dictionary<string, string> Kinds = new()
        {
            ["nature_reserve"] = NatureReserve,
            ["protected_area"] = NatureReserve,
            ["park"] = "Park",
            ["wood"] = "Wood",
            ["forest"] = "Wood",
            ["wetland"] = "Wetland",
            ["water"] = "Water",
            ["lake"] = "Water",
            ["reservoir"] = "Water",
            ["basin"] = "Water",
            ["island"] = "Island",
            ["islet"] = "Island",
            ["beach"] = "Coast",
            ["sand"] = "Coast",
            ["shingle"] = "Coast",
            ["cliff"] = "Coast"
        };

        private static readonly string[] KindKeys = ["leisure", "boundary", "place", "natural", "landuse", "water"];

        public async Task<Result<FindReserveAreasDto>> FindReserveAreas(double latitude, double longitude)
        {
            if (!await IsAdmin())
            {
                return Result<FindReserveAreasDto>.From(NotAdminFail());
            }

            if (!IsInTheUk(latitude, longitude))
            {
                return Result<FindReserveAreasDto>.Fail("Fledge only covers the UK");
            }

            if (await AskOverpass(() => overpassClient.GetAreasNear(longitude, latitude)) is not { } elements)
            {
                return Result<FindReserveAreasDto>.ConflictFail("OpenStreetMap isn't answering just now. Try again in a few minutes, or use a circle");
            }

            var savedReferences = await context.Reserves.Where(reserve => reserve.OsmReference != null).Select(reserve => reserve.OsmReference!).ToListAsync();
            var place = new Point(longitude, latitude);

            var areas = elements
                .Select(element => (Element: element, Shape: reserveShapeHelper.GetShape(element)!, Kind: GetKind(element)))
                .Where(area => area.Shape != null && area.Shape.AreaHectares <= LargestAreaHectares)
                .OrderByDescending(area => area.Kind == NatureReserve)
                .ThenBy(area => area.Shape.Boundary.Distance(place))
                .ThenBy(area => area.Shape.AreaHectares)
                .Take(MostAreas)
                .Select(area => new ReserveAreaDto
                {
                    Osm = area.Element.Reference,
                    Name = area.Element.Tags["name"],
                    Kind = area.Kind,
                    Operator = area.Element.Tags.GetValueOrDefault("operator"),
                    AreaHectares = area.Shape.AreaHectares,
                    Boundary = reserveShapeHelper.GetCoordinates(area.Shape.Boundary),
                    IsAdded = savedReferences.Contains(area.Element.Reference)
                })
                .ToList();

            return Result<FindReserveAreasDto>.Ok(new FindReserveAreasDto { Areas = areas });
        }

        public async Task<Result<AddReserveDto>> AddReserve(AddReserveRequest request)
        {
            if (!await IsAdmin())
            {
                return Result<AddReserveDto>.From(NotAdminFail());
            }

            var details = CheckDetails(request.Name, request.County, request.Operator);

            if (!details.Success)
            {
                return Result<AddReserveDto>.From(details);
            }

            var (name, county, lookedAfterBy) = details.Value;
            var existing = await context.Reserves
                .Where(reserve => (request.Osm != null && reserve.OsmReference == request.Osm) || (reserve.Name == name && reserve.County == county))
                .Select(reserve => reserve.Name)
                .FirstOrDefaultAsync();

            if (existing != null)
            {
                return Result<AddReserveDto>.ConflictFail($"{existing} is already in Fledge");
            }

            var shape = request.Osm == null ? GetCircle(request) : await GetOutline(request.Osm);

            if (!shape.Success)
            {
                return Result<AddReserveDto>.From(shape);
            }

            var reserve = new Reserve
            {
                OsmReference = request.Osm,
                Name = name,
                County = county,
                Operator = lookedAfterBy,
                Website = shape.Value.Website,
                Location = shape.Value.Location,
                Boundary = shape.Value.Boundary,
                AreaHectares = shape.Value.AreaHectares,
                ImportedAt = DateTime.UtcNow
            };
            context.Reserves.Add(reserve);
            await context.SaveChangesAsync();

            Log.Information($"[Reserves] Added {name} ({request.Osm ?? "a circle"})");
            return Result<AddReserveDto>.Ok(new AddReserveDto { Id = reserve.Id });
        }

        public async Task<Result> UpdateReserve(UpdateReserveRequest request)
        {
            if (!await IsAdmin())
            {
                return NotAdminFail();
            }

            var details = CheckDetails(request.Name, request.County, request.Operator);

            if (!details.Success)
            {
                return details;
            }

            var (name, county, lookedAfterBy) = details.Value;
            var updated = await context.Reserves
                .Where(reserve => reserve.Id == request.Id)
                .ExecuteUpdateAsync(update => update
                    .SetProperty(reserve => reserve.Name, name)
                    .SetProperty(reserve => reserve.County, county)
                    .SetProperty(reserve => reserve.Operator, lookedAfterBy));

            return updated == 1 ? Result.Ok() : NoReserveFail();
        }

        public async Task<Result> DeleteReserve(int reserveId)
        {
            if (!await IsAdmin())
            {
                return NotAdminFail();
            }

            var reserve = await context.Reserves.FirstOrDefaultAsync(reserve => reserve.Id == reserveId);

            if (reserve == null)
            {
                return NoReserveFail();
            }

            if (await context.Trips.AnyAsync(trip => trip.ReserveId == reserveId))
            {
                return Result.ConflictFail("Someone has been on a trip here, so it can't be removed. Their birds would go with it");
            }

            // Its bird list goes with it
            context.Reserves.Remove(reserve);
            await context.SaveChangesAsync();

            Log.Information($"[Reserves] Removed {reserve.Name}");
            return Result.Ok();
        }

        private Task<bool> IsAdmin()
        {
            var userId = userContextHelper.GetUserId();
            return context.Users.AnyAsync(user => user.Id == userId && user.IsAdmin);
        }

        private static Result NotAdminFail()
        {
            return Result.ForbiddenFail("Only the person who runs this Fledge can change its reserves");
        }

        private static Result NoReserveFail()
        {
            return Result.NotFoundFail("That reserve doesn't exist");
        }

        private static Result<(string Name, string County, string? Operator)> CheckDetails(string name, string county, string? lookedAfterBy)
        {
            (string Name, string County, string? Operator) details = (name.Trim(), county.Trim(), string.IsNullOrWhiteSpace(lookedAfterBy) ? null : lookedAfterBy.Trim());

            if (details.Name.Length is 0 or > LongestName)
            {
                return Result<(string, string, string?)>.Fail($"Give the reserve a name of up to {LongestName} characters");
            }

            if (details.County.Length is 0 or > LongestCounty)
            {
                return Result<(string, string, string?)>.Fail($"Say which county it's in, in up to {LongestCounty} characters");
            }

            return details.Operator?.Length > LongestOperator
                ? Result<(string, string, string?)>.Fail($"Who looks after it can be up to {LongestOperator} characters")
                : Result<(string, string, string?)>.Ok(details);
        }

        private Result<ReserveShapeDto> GetCircle(AddReserveRequest request)
        {
            if (request is not { Latitude: { } latitude, Longitude: { } longitude, RadiusKm: { } radiusKm } || !IsInTheUk(latitude, longitude))
            {
                return Result<ReserveShapeDto>.Fail("Fledge only covers the UK");
            }

            return radiusKm is >= SmallestRadiusKm and <= LargestRadiusKm
                ? Result<ReserveShapeDto>.Ok(reserveShapeHelper.GetCircle(longitude, latitude, radiusKm))
                : Result<ReserveShapeDto>.Fail($"A circle can be up to {LargestRadiusKm} km from the middle to the edge");
        }

        /// <summary>Asked for again rather than taken from the app, so a boundary is always what OpenStreetMap has</summary>
        private async Task<Result<ReserveShapeDto>> GetOutline(string osmReference)
        {
            if (!OsmReferencePattern().IsMatch(osmReference))
            {
                return Result<ReserveShapeDto>.Fail("That isn't an area on OpenStreetMap");
            }

            if (await AskOverpass(() => overpassClient.GetElements([osmReference])) is not { } elements)
            {
                return Result<ReserveShapeDto>.ConflictFail("OpenStreetMap isn't answering just now, so it wasn't added. Try again in a few minutes");
            }

            var shape = elements.Select(reserveShapeHelper.GetShape).FirstOrDefault();

            return shape == null
                ? Result<ReserveShapeDto>.Fail("OpenStreetMap doesn't have an outline for that any more. Pick another, or use a circle")
                : Result<ReserveShapeDto>.Ok(shape);
        }

        /// <summary>Null when it didn't answer. It's a free server that's often busy, so that's nothing out of the ordinary</summary>
        private static async Task<List<OsmElementDto>?> AskOverpass(Func<Task<List<OsmElementDto>>> ask)
        {
            try
            {
                return await ask().WaitAsync(LongestWait);
            }
            catch (Exception ex) when (ex is HttpRequestException or InvalidOperationException or JsonException or TaskCanceledException or TimeoutException)
            {
                Log.Warning(ex, "[Reserves] Overpass didn't answer");
                return null;
            }
        }

        private static string GetKind(OsmElementDto element)
        {
            // In order, so a wood that's also a nature reserve is a nature reserve
            var values = KindKeys.Select(key => element.Tags.GetValueOrDefault(key)).OfType<string>();
            return values.Select(value => Kinds.GetValueOrDefault(value)).FirstOrDefault(kind => kind != null) ?? "Open country";
        }

        /// <summary>Roughly: with the Channel Islands, and the edge of Ireland and France</summary>
        private static bool IsInTheUk(double latitude, double longitude)
        {
            return latitude is >= 49 and <= 61.5 && longitude is >= -14 and <= 2.5;
        }

        [GeneratedRegex(@"^(way|relation)/[0-9]{1,18}\z")]
        private static partial Regex OsmReferencePattern();
    }
}
