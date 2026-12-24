using Fledge.Domain.Database.Context;
using Fledge.Domain.Database.Models;
using Fledge.Domain.DTOs.Trips.Requests;
using Fledge.Domain.DTOs.Trips.Responses;
using Fledge.Domain.Interfaces.Api.Trips;
using Fledge.Domain.Interfaces.Helpers.Auth;
using Fledge.Domain.Results;
using Fledge.Domain.Services.Photos;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using System.Linq.Expressions;

namespace Fledge.Domain.Services.Trips
{
    public class TripService(AppDbContext context, IUserContextHelper userContextHelper) : ITripService
    {
        private const int HighestCount = 99_999;

        private static readonly Expression<Func<Trip, TripDto>> ToDto = trip => new TripDto
        {
            Id = trip.Id,
            ReserveId = trip.ReserveId,
            StartedAt = trip.StartedAt,
            EndedAt = trip.EndedAt,
            Notes = trip.Notes,
            ChangedAt = trip.ChangedAt,
            Sightings = trip.Sightings
                .OrderBy(sighting => sighting.FoundAt)
                .ThenBy(sighting => sighting.Id)
                .Select(sighting => new TripSightingDto
                {
                    Code = sighting.Species.Code,
                    Count = sighting.Count,
                    Method = sighting.Method,
                    FoundAt = sighting.FoundAt
                })
                .ToList(),
            Unsure = trip.UnsureSightings
                .OrderBy(unsure => unsure.FoundAt)
                .ThenBy(unsure => unsure.Id)
                .Select(unsure => new UnsureSightingDto
                {
                    Id = unsure.Id,
                    FoundAt = unsure.FoundAt,
                    Size = unsure.Size,
                    Place = unsure.Place,
                    Action = unsure.Action,
                    Colours = unsure.Colours,
                    Candidates = unsure.Candidates
                })
                .ToList()
        };

        public async Task<GetTripsDto> GetTrips()
        {
            var userId = userContextHelper.GetUserId();

            var trips = await context.Trips
                .Where(trip => trip.UserId == userId)
                .OrderByDescending(trip => trip.StartedAt)
                .Select(ToDto)
                .ToListAsync();

            var photos = await context.Photos
                .Where(photo => photo.Sighting.Trip.UserId == userId)
                .OrderBy(photo => photo.AddedAt)
                .ThenBy(photo => photo.Id)
                .Select(PhotoService.ToDto)
                .ToListAsync();

            var reserves = await context.Reserves
                .Where(reserve => context.Trips.Any(trip => trip.UserId == userId && trip.ReserveId == reserve.Id))
                .OrderBy(reserve => reserve.Id)
                .Select(reserve => new VisitedReserveDto
                {
                    Id = reserve.Id,
                    Regulars = reserve.Species.Where(bird => bird.IsRegular).Select(bird => bird.Species.Code).ToList()
                })
                .ToListAsync();

            return new GetTripsDto { Trips = trips, Photos = photos, Reserves = reserves };
        }

        public async Task<Result<TripDto>> SaveTrip(SaveTripRequest request)
        {
            if (FindProblem(request) is { } problem)
            {
                return Result<TripDto>.Fail(problem);
            }

            var userId = userContextHelper.GetUserId();
            var trip = await context.Trips
                .Include(trip => trip.Sightings)
                .Include(trip => trip.UnsureSightings)
                .AsSplitQuery()
                .FirstOrDefaultAsync(trip => trip.Id == request.Id);

            if (trip != null && trip.UserId != userId)
            {
                return Result<TripDto>.NotFoundFail("That trip doesn't exist");
            }

            if (trip == null || trip.ChangedAt < request.ChangedAt.ToUniversalTime())
            {
                var result = await SaveChange(trip, request, userId);

                if (!result.Success)
                {
                    return Result<TripDto>.From(result);
                }
            }

            return Result<TripDto>.Ok(await context.Trips.Where(saved => saved.Id == request.Id).Select(ToDto).FirstAsync());
        }

        public async Task DeleteTrip(Guid tripId)
        {
            var userId = userContextHelper.GetUserId();
            await context.Trips.Where(trip => trip.Id == tripId && trip.UserId == userId).ExecuteDeleteAsync();
        }

        private async Task<Result> SaveChange(Trip? trip, SaveTripRequest request, int userId)
        {
            if (!await context.Reserves.AnyAsync(reserve => reserve.Id == request.ReserveId))
            {
                return Result.NotFoundFail("That reserve doesn't exist");
            }

            var codes = request.Sightings.Select(sighting => sighting.Code)
                .Concat(request.Unsure.SelectMany(unsure => unsure.Candidates))
                .Distinct()
                .ToList();
            var speciesIds = await context.Species
                .Where(species => codes.Contains(species.Code))
                .ToDictionaryAsync(species => species.Code, species => species.Id);

            if (speciesIds.Count != codes.Count)
            {
                return Result.Fail("One of those birds isn't in Fledge");
            }

            if (trip == null)
            {
                trip = new Trip { Id = request.Id, UserId = userId, Notes = request.Notes };
                context.Trips.Add(trip);
            }

            trip.ReserveId = request.ReserveId;
            trip.StartedAt = request.StartedAt.ToUniversalTime();
            trip.EndedAt = request.EndedAt?.ToUniversalTime();
            trip.Notes = request.Notes;
            trip.ChangedAt = request.ChangedAt.ToUniversalTime();
            SetSightings(trip, request.Sightings, speciesIds);
            SetUnsureSightings(trip, request.Unsure);

            try
            {
                await context.SaveChangesAsync();
                return Result.Ok();
            }
            catch (DbUpdateException ex) when (IsSavedElsewhere(ex))
            {
                // The same trip was being saved by another request at the same moment, e.g. one the device gave up waiting for
                return Result.ConflictFail("That trip is being saved already. Try again in a moment");
            }
        }

        private static bool IsSavedElsewhere(DbUpdateException exception)
        {
            return exception is DbUpdateConcurrencyException
                || exception.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation };
        }

        private static void SetSightings(Trip trip, List<SaveTripSightingRequest> requested, Dictionary<string, int> speciesIds)
        {
            var saved = trip.Sightings.ToDictionary(sighting => sighting.SpeciesId);
            var keptIds = requested.Select(sighting => speciesIds[sighting.Code]).ToHashSet();

            foreach (var removed in saved.Values.Where(sighting => !keptIds.Contains(sighting.SpeciesId)))
            {
                trip.Sightings.Remove(removed);
            }

            foreach (var request in requested)
            {
                if (!saved.TryGetValue(speciesIds[request.Code], out var sighting))
                {
                    sighting = new Sighting { SpeciesId = speciesIds[request.Code] };
                    trip.Sightings.Add(sighting);
                }

                sighting.Count = request.Count;
                sighting.Method = request.Method;
                sighting.FoundAt = request.FoundAt.ToUniversalTime();
            }
        }

        private static void SetUnsureSightings(Trip trip, List<SaveUnsureSightingRequest> requested)
        {
            var saved = trip.UnsureSightings.ToDictionary(unsure => unsure.Id);
            var keptIds = requested.Select(unsure => unsure.Id).ToHashSet();

            foreach (var settled in saved.Values.Where(unsure => !keptIds.Contains(unsure.Id)))
            {
                trip.UnsureSightings.Remove(settled);
            }

            foreach (var request in requested)
            {
                if (!saved.TryGetValue(request.Id, out var unsure))
                {
                    unsure = new UnsureSighting { Id = request.Id };
                    trip.UnsureSightings.Add(unsure);
                }

                unsure.FoundAt = request.FoundAt.ToUniversalTime();
                unsure.Size = request.Size;
                unsure.Place = request.Place;
                unsure.Action = request.Action;
                unsure.Colours = request.Colours;
                unsure.Candidates = request.Candidates;
            }
        }

        /// <summary>What's wrong with a trip, or null. Only things the app never sends, as it can't put a trip right by itself</summary>
        private static string? FindProblem(SaveTripRequest request)
        {
            if (request.Id == Guid.Empty)
            {
                return "That trip has no id";
            }

            if (request.EndedAt < request.StartedAt)
            {
                return "A trip can't finish before it starts";
            }

            if (request.Sightings.Any(sighting => sighting.Count is < 1 or > HighestCount))
            {
                return $"Counts go from 1 to {HighestCount:N0}";
            }

            if (request.Sightings.Any(sighting => !Enum.IsDefined(sighting.Method)))
            {
                return "Birds can be heard or seen";
            }

            if (request.Unsure.Any(unsure => unsure.Id == Guid.Empty) || request.Unsure.DistinctBy(unsure => unsure.Id).Count() != request.Unsure.Count)
            {
                return "Each bird you're not sure of needs its own id";
            }

            return request.Sightings.DistinctBy(sighting => sighting.Code).Count() == request.Sightings.Count
                ? null
                : "Each bird can only be on a trip once";
        }
    }
}
