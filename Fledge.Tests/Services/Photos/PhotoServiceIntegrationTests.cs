using Fledge.Domain.Database.Context;
using Fledge.Domain.Database.Models;
using Fledge.Domain.DTOs.Photos;
using Fledge.Domain.DTOs.Photos.Requests;
using Fledge.Domain.DTOs.Trips.Requests;
using Fledge.Domain.Enums;
using Fledge.Domain.Helpers.Photos;
using Fledge.Domain.Interfaces.Helpers.Photos;
using Fledge.Domain.Results;
using Fledge.Domain.Services.Photos;
using Fledge.Domain.Services.Trips;
using Fledge.Tests.Infrastructure;
using Microsoft.EntityFrameworkCore;
using Moq;
using MockFactory = Fledge.Tests.Infrastructure.MockFactory;

namespace Fledge.Tests.Services.Photos
{
    [TestFixture]
    public class PhotoServiceIntegrationTests : DatabaseIntegrationTestBase
    {
        private static readonly DateTime Started = new(2026, 12, 23, 10, 12, 0, DateTimeKind.Utc);

        private User _user = null!;
        private SaveTripRequest _trip = null!;
        private Mock<IPhotoFileHelper> _photoFileHelper = null!;
        private PhotoService _photoService = null!;

        protected override async Task CustomSetUp()
        {
            _user = await TestDatabaseSeedHelper.SeedTestUser(DbContext);
            var reserve = await TestDatabaseSeedHelper.SeedReserve(DbContext);
            await TestDatabaseSeedHelper.SeedSpecies(DbContext, "robin", "Robin");
            await TestDatabaseSeedHelper.SeedSpecies(DbContext, "coot", "Coot");
            _trip = new SaveTripRequest
            {
                Id = Guid.NewGuid(),
                ReserveId = reserve.Id,
                StartedAt = Started,
                EndedAt = null,
                Notes = "",
                ChangedAt = Started,
                Sightings = [new SaveTripSightingRequest { Code = "robin", Count = 1, Method = SightingMethod.Seen, FoundAt = Started }]
            };
            await CreateTripService(DbContext, _user.Id).SaveTrip(_trip);
            _photoFileHelper = new Mock<IPhotoFileHelper>();
            _photoService = CreatePhotoService(DbContext, _user.Id);
        }

        [Test]
        public async Task SavePhoto_BirdOnTheTrip_SavesItAndItsFiles()
        {
            var request = CreateRequest();

            var result = await SavePhoto(request);

            using (Assert.EnterMultipleScope())
            {
                Assert.That(result.Success, Is.True);
                Assert.That(result.Value.Id, Is.EqualTo(request.Id));
                Assert.That(result.Value.TripId, Is.EqualTo(_trip.Id));
                Assert.That(result.Value.Code, Is.EqualTo("robin"));
                Assert.That(result.Value.Key, Is.Not.EqualTo(request.Id).And.Not.EqualTo(Guid.Empty));
            }

            _photoFileHelper.Verify(x => x.Save(result.Value.Key, It.IsAny<ResizedPhotoDto>()), Times.Once);
            var listed = (await CreateTripService(DbContext, _user.Id).GetTrips()).Photos;
            Assert.That(listed.Single().Key, Is.EqualTo(result.Value.Key));
        }

        [Test]
        public async Task SavePhoto_SentTwice_KeepsTheFirst()
        {
            var request = CreateRequest();

            var first = await SavePhoto(request);
            var again = await SavePhoto(request);

            Assert.That(again.Value.Key, Is.EqualTo(first.Value.Key));
            Assert.That(await DbContext.Photos.CountAsync(), Is.EqualTo(1));
            _photoFileHelper.Verify(x => x.Save(It.IsAny<Guid>(), It.IsAny<ResizedPhotoDto>()), Times.Once);
        }

        [Test]
        public async Task SavePhoto_SentTwiceAtOnce_LeavesNoStrayFiles()
        {
            var request = CreateRequest();

            var results = await Task.WhenAll(Enumerable.Range(0, 4).Select(async _ =>
            {
                await using var context = CreateDbContext();
                return await CreatePhotoService(context, _user.Id).SavePhoto(request, new MemoryStream(PhotoTestData.CreateJpeg()));
            }));

            var conflicts = results.Count(result => result.ErrorType == ResultErrorType.Conflict);
            Assert.That(results.Count(result => result.Success), Is.EqualTo(4 - conflicts).And.GreaterThan(0));
            Assert.That(await DbContext.Photos.CountAsync(), Is.EqualTo(1));
            _photoFileHelper.Verify(x => x.Delete(It.IsAny<Guid>()), Times.Exactly(conflicts));
        }

        [Test]
        public async Task SavePhoto_BirdTakenOffMeanwhile_ConflictsAndLeavesNoStrayFiles()
        {
            _photoFileHelper.Setup(x => x.Save(It.IsAny<Guid>(), It.IsAny<ResizedPhotoDto>()))
                .Returns(() => DbContext.Sightings.ExecuteDeleteAsync());

            var result = await SavePhoto(CreateRequest());

            Assert.That(result.ErrorType, Is.EqualTo(ResultErrorType.Conflict));
            _photoFileHelper.Verify(x => x.Delete(It.IsAny<Guid>()), Times.Once);
        }

        [Test]
        public async Task SavePhoto_BirdNotOnTheTrip_IsNotFound()
        {
            var request = CreateRequest();
            request.Code = "coot";

            Assert.That((await SavePhoto(request)).ErrorType, Is.EqualTo(ResultErrorType.NotFound));
        }

        [Test]
        public async Task SavePhoto_SomeoneElsesTrip_IsNotFound()
        {
            var other = await TestDatabaseSeedHelper.SeedTestUser(DbContext, "other");

            var result = await CreatePhotoService(DbContext, other.Id).SavePhoto(CreateRequest(), new MemoryStream(PhotoTestData.CreateJpeg()));

            Assert.That(result.ErrorType, Is.EqualTo(ResultErrorType.NotFound));
            Assert.That(await DbContext.Photos.AnyAsync(), Is.False);
        }

        [Test]
        public async Task SavePhoto_NotAPhoto_Fails()
        {
            var result = await _photoService.SavePhoto(CreateRequest(), new MemoryStream("hello"u8.ToArray()));

            Assert.That(result.ErrorType, Is.EqualTo(ResultErrorType.BadRequest));
            Assert.That(result.Error, Is.EqualTo("That file isn't a photo Fledge can open"));
        }

        [Test]
        public async Task SavePhoto_TooManyOfOneBird_Fails()
        {
            for (var i = 0; i < 20; i++)
            {
                Assert.That((await SavePhoto(CreateRequest())).Success, Is.True);
            }

            Assert.That((await SavePhoto(CreateRequest())).Error, Is.EqualTo("A bird can have 20 photos on each trip"));
        }

        [Test]
        public async Task SavePhoto_AccountIsFull_Fails()
        {
            var sighting = await DbContext.Sightings.SingleAsync();
            DbContext.Photos.AddRange(Enumerable.Range(0, 2000).Select(_ => new Photo
            {
                Id = Guid.NewGuid(),
                SightingId = sighting.Id,
                Key = Guid.NewGuid(),
                AddedAt = Started
            }));
            await DbContext.SaveChangesAsync();
            _trip.Sightings.Add(new SaveTripSightingRequest { Code = "coot", Count = 1, Method = SightingMethod.Seen, FoundAt = Started });
            _trip.ChangedAt = Started.AddMinutes(1);
            await CreateTripService(DbContext, _user.Id).SaveTrip(_trip);
            var request = CreateRequest();
            request.Code = "coot";

            Assert.That((await SavePhoto(request)).Error, Is.EqualTo("You can keep 2,000 photos. Delete some to add more"));
        }

        [Test]
        public async Task SaveTrip_ChangedAfterwards_KeepsThePhotosOfBirdsStillOnIt()
        {
            await SavePhoto(CreateRequest());
            var tripService = CreateTripService(DbContext, _user.Id);

            _trip.Sightings.Single().Count = 4;
            _trip.ChangedAt = Started.AddMinutes(1);
            await tripService.SaveTrip(_trip);
            Assert.That((await tripService.GetTrips()).Photos, Has.Count.EqualTo(1));

            _trip.Sightings = [];
            _trip.ChangedAt = Started.AddMinutes(2);
            await tripService.SaveTrip(_trip);
            Assert.That((await tripService.GetTrips()).Photos, Is.Empty);
        }

        [Test]
        public async Task DeletePhoto_Own_DeletesItAndItsFiles()
        {
            var photo = (await SavePhoto(CreateRequest())).Value;

            await _photoService.DeletePhoto(photo.Id);
            await _photoService.DeletePhoto(photo.Id);

            Assert.That(await DbContext.Photos.AsNoTracking().AnyAsync(), Is.False);
            _photoFileHelper.Verify(x => x.Delete(photo.Key), Times.Once);
        }

        [Test]
        public async Task DeletePhoto_SomeoneElses_LeavesIt()
        {
            var photo = (await SavePhoto(CreateRequest())).Value;
            var other = await TestDatabaseSeedHelper.SeedTestUser(DbContext, "other");

            await CreatePhotoService(DbContext, other.Id).DeletePhoto(photo.Id);

            Assert.That(await DbContext.Photos.AsNoTracking().AnyAsync(), Is.True);
            _photoFileHelper.Verify(x => x.Delete(It.IsAny<Guid>()), Times.Never);
        }

        [Test]
        public async Task GetTrips_SomeoneElsesPhotos_AreLeftOut()
        {
            await SavePhoto(CreateRequest());
            var other = await TestDatabaseSeedHelper.SeedTestUser(DbContext, "other");

            Assert.That((await CreateTripService(DbContext, other.Id).GetTrips()).Photos, Is.Empty);
        }

        [Test]
        public async Task DeleteUnusedFiles_PhotoOfADeletedTrip_DeletesOnlyItsFiles()
        {
            var kept = (await SavePhoto(CreateRequest())).Value.Key;
            var unused = Guid.NewGuid();
            _photoFileHelper.Setup(x => x.FindSavedBefore(It.IsAny<DateTime>())).Returns([kept, unused]);

            await _photoService.DeleteUnusedFiles();

            _photoFileHelper.Verify(x => x.Delete(unused), Times.Once);
            _photoFileHelper.Verify(x => x.Delete(kept), Times.Never);
        }

        private Task<Result<Domain.DTOs.Photos.Responses.PhotoDto>> SavePhoto(SavePhotoRequest request)
        {
            return _photoService.SavePhoto(request, new MemoryStream(PhotoTestData.CreateJpeg()));
        }

        private SavePhotoRequest CreateRequest()
        {
            return new SavePhotoRequest { Id = Guid.NewGuid(), TripId = _trip.Id, Code = "robin", AddedAt = Started.AddMinutes(5) };
        }

        private PhotoService CreatePhotoService(AppDbContext context, int userId)
        {
            return new PhotoService(context, MockFactory.CreateUserContextHelper(userId).Object, new PhotoResizeHelper(), _photoFileHelper.Object, TimeProvider.System);
        }

        private static TripService CreateTripService(AppDbContext context, int userId)
        {
            return new TripService(context, MockFactory.CreateUserContextHelper(userId).Object);
        }
    }
}
