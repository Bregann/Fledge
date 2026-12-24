using Fledge.Domain.Database.Models;
using Fledge.Domain.DTOs.Trips.Requests;
using Fledge.Domain.Enums;
using Fledge.Domain.Results;
using Fledge.Domain.Services.Trips;
using Fledge.Tests.Infrastructure;
using Microsoft.EntityFrameworkCore;

namespace Fledge.Tests.Services.Trips
{
    [TestFixture]
    public class TripServiceIntegrationTests : DatabaseIntegrationTestBase
    {
        private static readonly DateTime Started = new(2026, 12, 23, 10, 12, 0, DateTimeKind.Utc);

        private User _user = null!;
        private Reserve _reserve = null!;
        private TripService _tripService = null!;

        protected override async Task CustomSetUp()
        {
            _user = await TestDatabaseSeedHelper.SeedTestUser(DbContext);
            _reserve = await TestDatabaseSeedHelper.SeedReserve(DbContext);
            await TestDatabaseSeedHelper.SeedSpecies(DbContext, "robin", "Robin");
            await TestDatabaseSeedHelper.SeedSpecies(DbContext, "coot", "Coot");
            _tripService = new TripService(DbContext, MockFactory.CreateUserContextHelper(_user.Id).Object);
        }

        [Test]
        public async Task SaveTrip_NewTrip_SavesItAsSent()
        {
            var request = CreateRequest(Sighting("coot", 24), Sighting("robin", 1, SightingMethod.Heard));
            request.EndedAt = Started.AddHours(2);
            request.Notes = "Frosty";

            var result = await _tripService.SaveTrip(request);

            using (Assert.EnterMultipleScope())
            {
                Assert.That(result.Success, Is.True);
                Assert.That(result.Value.Id, Is.EqualTo(request.Id));
                Assert.That(result.Value.ReserveId, Is.EqualTo(_reserve.Id));
                Assert.That(result.Value.StartedAt, Is.EqualTo(Started));
                Assert.That(result.Value.EndedAt, Is.EqualTo(Started.AddHours(2)));
                Assert.That(result.Value.Notes, Is.EqualTo("Frosty"));
                Assert.That(result.Value.Sightings.Select(sighting => (sighting.Code, sighting.Count, sighting.Method)),
                    Is.EqualTo(new[] { ("coot", 24, SightingMethod.Seen), ("robin", 1, SightingMethod.Heard) }));
            }
            Assert.That((await DbContext.Trips.SingleAsync()).UserId, Is.EqualTo(_user.Id));
        }

        [Test]
        public async Task SaveTrip_SameTripTwice_SavesItOnce()
        {
            var request = CreateRequest(Sighting("coot", 24));

            await _tripService.SaveTrip(request);
            var again = await _tripService.SaveTrip(request);

            Assert.That(again.Success, Is.True);
            Assert.That(await DbContext.Trips.CountAsync(), Is.EqualTo(1));
            Assert.That(await DbContext.Sightings.CountAsync(), Is.EqualTo(1));
        }

        [Test]
        public async Task SaveTrip_LaterChange_AddsChangesAndRemovesBirds()
        {
            await TestDatabaseSeedHelper.SeedSpecies(DbContext, "wren", "Wren");
            var request = CreateRequest(Sighting("coot", 1), Sighting("robin", 1, SightingMethod.Heard));
            await _tripService.SaveTrip(request);

            request.Sightings = [Sighting("robin", 2), Sighting("wren", 1)];
            request.ChangedAt = Started.AddMinutes(9);
            var result = await _tripService.SaveTrip(request);

            Assert.That(result.Value.Sightings.Select(sighting => (sighting.Code, sighting.Count, sighting.Method)),
                Is.EquivalentTo(new[] { ("robin", 2, SightingMethod.Seen), ("wren", 1, SightingMethod.Seen) }));
            Assert.That(await DbContext.Sightings.CountAsync(), Is.EqualTo(2));
        }

        [Test]
        public async Task SaveTrip_EarlierChangeArrivesLate_KeepsAndReturnsTheLatest()
        {
            var request = CreateRequest(Sighting("coot", 5));
            request.ChangedAt = Started.AddMinutes(9);
            await _tripService.SaveTrip(request);

            request.Sightings = [Sighting("coot", 1)];
            request.ChangedAt = Started.AddMinutes(3);
            var result = await _tripService.SaveTrip(request);

            Assert.That(result.Value.Sightings.Single().Count, Is.EqualTo(5));
            Assert.That(result.Value.ChangedAt, Is.EqualTo(Started.AddMinutes(9)));
        }

        [Test]
        public async Task SaveTrip_SentTwiceAtOnce_SavesItOnce()
        {
            var request = CreateRequest(Sighting("coot", 3), Sighting("robin", 1));

            var results = await Task.WhenAll(Enumerable.Range(0, 6).Select(async _ =>
            {
                await using var context = CreateDbContext();
                return await new TripService(context, MockFactory.CreateUserContextHelper(_user.Id).Object).SaveTrip(request);
            }));

            Assert.That(results.Any(result => result.Success), Is.True);
            Assert.That(results.Where(result => !result.Success).Select(result => result.ErrorType), Is.All.EqualTo(ResultErrorType.Conflict));
            Assert.That(await DbContext.Sightings.CountAsync(), Is.EqualTo(2));
        }

        [Test]
        public async Task SaveTrip_TheDatabaseFails_IsNotCalledAConflict()
        {
            // Their account has gone, so there's nobody for the trip to belong to
            await DbContext.Users.ExecuteDeleteAsync();

            await Assert.ThrowsAsync<DbUpdateException>(() => _tripService.SaveTrip(CreateRequest()));
        }

        [Test]
        public async Task SaveTrip_SomeoneElsesTrip_IsNotFoundAndUntouched()
        {
            var request = CreateRequest(Sighting("coot", 3));
            await _tripService.SaveTrip(request);
            var other = await TestDatabaseSeedHelper.SeedTestUser(DbContext, "other");

            request.Notes = "Mine now";
            request.ChangedAt = Started.AddDays(1);
            var result = await new TripService(DbContext, MockFactory.CreateUserContextHelper(other.Id).Object).SaveTrip(request);

            Assert.That(result.ErrorType, Is.EqualTo(ResultErrorType.NotFound));
            Assert.That((await DbContext.Trips.AsNoTracking().SingleAsync()).Notes, Is.Empty);
        }

        [Test]
        public async Task SaveTrip_UnknownReserve_IsNotFound()
        {
            var request = CreateRequest();
            request.ReserveId = 404;

            var result = await _tripService.SaveTrip(request);

            Assert.That(result.ErrorType, Is.EqualTo(ResultErrorType.NotFound));
            Assert.That(result.Error, Is.EqualTo("That reserve doesn't exist"));
        }

        [TestCase("dodo", 1, SightingMethod.Seen, "One of those birds isn't in Fledge")]
        [TestCase("robin", 0, SightingMethod.Seen, "Counts go from 1 to 99,999")]
        [TestCase("robin", 100_000, SightingMethod.Seen, "Counts go from 1 to 99,999")]
        [TestCase("robin", 1, (SightingMethod)9, "Birds can be heard or seen")]
        [TestCase("coot", 1, SightingMethod.Seen, "Each bird can only be on a trip once")]
        public async Task SaveTrip_BadSighting_FailsAndSavesNothing(string code, int count, SightingMethod method, string error)
        {
            var result = await _tripService.SaveTrip(CreateRequest(Sighting("coot", 1), Sighting(code, count, method)));

            Assert.That(result.ErrorType, Is.EqualTo(ResultErrorType.BadRequest));
            Assert.That(result.Error, Is.EqualTo(error));
            Assert.That(await DbContext.Trips.AnyAsync(), Is.False);
        }

        [Test]
        public async Task SaveTrip_UnsureSightings_AreKeptUntilTheyreSettled()
        {
            var request = CreateRequest();
            var between = Unsure("robin", "coot");
            between.Size = BirdSize.Robin;
            between.Colours = [BirdColour.Brown];
            request.Unsure = [between, Unsure()];

            var saved = (await _tripService.SaveTrip(request)).Value!;

            Assert.That(saved.Unsure.Select(unsure => unsure.Id), Is.EquivalentTo(request.Unsure.Select(unsure => unsure.Id)));
            var kept = saved.Unsure.Single(unsure => unsure.Id == between.Id);
            Assert.That(kept.Candidates, Is.EqualTo(new[] { "robin", "coot" }));
            Assert.That(kept.Size, Is.EqualTo(BirdSize.Robin));
            Assert.That(kept.Colours, Is.EqualTo(new[] { BirdColour.Brown }));
            Assert.That(kept.Place, Is.Null);

            DbContext.ChangeTracker.Clear();
            request.ChangedAt = Started.AddMinutes(10);
            request.Sightings = [Sighting("robin", 1)];
            request.Unsure = [request.Unsure[1]];
            var settled = (await _tripService.SaveTrip(request)).Value!;

            Assert.That(settled.Unsure.Select(unsure => unsure.Id), Is.EqualTo(new[] { request.Unsure[0].Id }));
            Assert.That(await DbContext.UnsureSightings.CountAsync(), Is.EqualTo(1));
        }

        [Test]
        public async Task SaveTrip_BadUnsureSighting_Fails()
        {
            var unknownBird = CreateRequest();
            unknownBird.Unsure = [Unsure("dodo")];
            var repeated = CreateRequest();
            var unsure = Unsure();
            repeated.Unsure = [unsure, unsure];

            Assert.That((await _tripService.SaveTrip(unknownBird)).Error, Is.EqualTo("One of those birds isn't in Fledge"));
            Assert.That((await _tripService.SaveTrip(repeated)).Error, Is.EqualTo("Each bird you're not sure of needs its own id"));
            Assert.That(await DbContext.Trips.AnyAsync(), Is.False);
        }

        [Test]
        public async Task SaveTrip_NoId_Fails()
        {
            var request = CreateRequest();
            request.Id = Guid.Empty;

            Assert.That((await _tripService.SaveTrip(request)).ErrorType, Is.EqualTo(ResultErrorType.BadRequest));
        }

        [Test]
        public async Task SaveTrip_FinishesBeforeItStarts_Fails()
        {
            var request = CreateRequest();
            request.EndedAt = Started.AddMinutes(-1);

            Assert.That((await _tripService.SaveTrip(request)).Error, Is.EqualTo("A trip can't finish before it starts"));
        }

        [Test]
        public async Task GetTrips_SeveralTrips_ReturnsOnlyTheirOwnLatestFirst()
        {
            var other = await TestDatabaseSeedHelper.SeedTestUser(DbContext, "other");
            var first = CreateRequest(Sighting("robin", 1));
            var second = CreateRequest();
            second.StartedAt = Started.AddDays(1);
            await _tripService.SaveTrip(first);
            await _tripService.SaveTrip(second);
            await new TripService(DbContext, MockFactory.CreateUserContextHelper(other.Id).Object).SaveTrip(CreateRequest());

            var trips = (await _tripService.GetTrips()).Trips;

            Assert.That(trips.Select(trip => trip.Id), Is.EqualTo(new[] { second.Id, first.Id }));
            Assert.That(trips[1].Sightings.Single().Code, Is.EqualTo("robin"));
        }

        [Test]
        public async Task GetTrips_Reserves_AreTheVisitedOnesWithTheirRegulars()
        {
            await TestDatabaseSeedHelper.SeedReserve(DbContext, "Not visited", "way/2");
            var species = await DbContext.Species.ToDictionaryAsync(species => species.Code, species => species.Id);
            await TestDatabaseSeedHelper.SeedReserveSpecies(DbContext, _reserve.Id, species["robin"]);
            await TestDatabaseSeedHelper.SeedReserveSpecies(DbContext, _reserve.Id, species["coot"], isRegular: false);
            await _tripService.SaveTrip(CreateRequest());
            await _tripService.SaveTrip(CreateRequest());

            var reserves = (await _tripService.GetTrips()).Reserves;

            Assert.That(reserves.Select(reserve => reserve.Id), Is.EqualTo(new[] { _reserve.Id }));
            Assert.That(reserves[0].Regulars, Is.EqualTo(new[] { "robin" }));
        }

        [Test]
        public async Task GetTrips_NoTrips_IsEmpty()
        {
            var result = await _tripService.GetTrips();

            Assert.That(result.Trips, Is.Empty);
            Assert.That(result.Reserves, Is.Empty);
        }

        [Test]
        public async Task DeleteTrip_OwnTrip_DeletesItAndItsSightings()
        {
            var request = CreateRequest(Sighting("robin", 1));
            await _tripService.SaveTrip(request);

            await _tripService.DeleteTrip(request.Id);
            await _tripService.DeleteTrip(request.Id);

            Assert.That(await DbContext.Trips.AsNoTracking().AnyAsync(), Is.False);
            Assert.That(await DbContext.Sightings.AsNoTracking().AnyAsync(), Is.False);
        }

        [Test]
        public async Task DeleteTrip_SomeoneElsesTrip_LeavesIt()
        {
            var request = CreateRequest();
            await _tripService.SaveTrip(request);
            var other = await TestDatabaseSeedHelper.SeedTestUser(DbContext, "other");

            await new TripService(DbContext, MockFactory.CreateUserContextHelper(other.Id).Object).DeleteTrip(request.Id);

            Assert.That(await DbContext.Trips.AsNoTracking().AnyAsync(), Is.True);
        }

        private SaveTripRequest CreateRequest(params SaveTripSightingRequest[] sightings)
        {
            return new SaveTripRequest
            {
                Id = Guid.NewGuid(),
                ReserveId = _reserve.Id,
                StartedAt = Started,
                EndedAt = null,
                Notes = "",
                ChangedAt = Started,
                Sightings = [.. sightings]
            };
        }

        private static SaveUnsureSightingRequest Unsure(params string[] candidates)
        {
            return new SaveUnsureSightingRequest
            {
                Id = Guid.NewGuid(),
                FoundAt = Started.AddMinutes(5),
                Size = null,
                Place = null,
                Action = null,
                Colours = [],
                Candidates = [.. candidates]
            };
        }

        private static SaveTripSightingRequest Sighting(string code, int count, SightingMethod method = SightingMethod.Seen)
        {
            return new SaveTripSightingRequest { Code = code, Count = count, Method = method, FoundAt = Started.AddMinutes(5) };
        }
    }
}
