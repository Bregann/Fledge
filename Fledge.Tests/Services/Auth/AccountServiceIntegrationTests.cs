using Fledge.Domain.Database.Models;
using Fledge.Domain.Enums;
using Fledge.Domain.Interfaces.Helpers.Photos;
using Fledge.Domain.Services.Auth;
using Fledge.Tests.Infrastructure;
using Microsoft.EntityFrameworkCore;
using Moq;
using MockFactory = Fledge.Tests.Infrastructure.MockFactory;

namespace Fledge.Tests.Services.Auth
{
    [TestFixture]
    public class AccountServiceIntegrationTests : DatabaseIntegrationTestBase
    {
        private Mock<IPhotoFileHelper> _photoFileHelper = null!;

        protected override Task CustomSetUp()
        {
            _photoFileHelper = new Mock<IPhotoFileHelper>();
            return Task.CompletedTask;
        }

        [Test]
        public async Task DeleteAccount_WithTripsAndPhotos_ShouldDeleteOnlyTheirs()
        {
            // Arrange
            var reserve = await TestDatabaseSeedHelper.SeedReserve(DbContext);
            var robin = await TestDatabaseSeedHelper.SeedSpecies(DbContext);
            var leaving = await TestDatabaseSeedHelper.SeedTestUser(DbContext, "leaving");
            var staying = await TestDatabaseSeedHelper.SeedTestUser(DbContext, "staying");
            var deletedKey = await SeedPhoto(leaving.Id, reserve.Id, robin.Id);
            var keptKey = await SeedPhoto(staying.Id, reserve.Id, robin.Id);
            await TestDatabaseSeedHelper.SeedRefreshToken(DbContext, leaving.Id, "phone", DateTime.UtcNow.AddDays(1));

            // Act
            await CreateService(leaving.Id).DeleteAccount();

            // Assert
            Assert.That(await DbContext.Users.Select(x => x.Username).ToListAsync(), Is.EqualTo(new[] { "staying" }));
            Assert.That(await DbContext.Trips.Select(x => x.UserId).ToListAsync(), Is.EqualTo(new[] { staying.Id }));
            Assert.That(await DbContext.Photos.Select(x => x.Key).ToListAsync(), Is.EqualTo(new[] { keptKey }));
            Assert.That(await DbContext.UserRefreshTokens.AnyAsync(), Is.False);
            _photoFileHelper.Verify(x => x.Delete(deletedKey), Times.Once);
            _photoFileHelper.VerifyNoOtherCalls();
        }

        [Test]
        public async Task DeleteAccount_WhenAlreadyDeleted_ShouldNotThrow()
        {
            await Assert.DoesNotThrowAsync(() => CreateService(1).DeleteAccount());
        }

        private AccountService CreateService(int userId)
        {
            return new AccountService(DbContext, MockFactory.CreateUserContextHelper(userId).Object, _photoFileHelper.Object);
        }

        private async Task<Guid> SeedPhoto(int userId, int reserveId, int speciesId)
        {
            var now = DateTime.UtcNow;
            var photo = new Photo { Id = Guid.NewGuid(), Key = Guid.NewGuid(), AddedAt = now };

            DbContext.Trips.Add(new Trip
            {
                Id = Guid.NewGuid(),
                UserId = userId,
                ReserveId = reserveId,
                StartedAt = now,
                Notes = "",
                ChangedAt = now,
                Sightings = [new Sighting { SpeciesId = speciesId, Count = 1, Method = SightingMethod.Seen, FoundAt = now, Photos = [photo] }]
            });
            await DbContext.SaveChangesAsync();
            return photo.Key;
        }
    }
}
