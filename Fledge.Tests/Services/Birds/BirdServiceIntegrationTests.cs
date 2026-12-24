using Fledge.Domain.Database.Models;
using Fledge.Domain.Results;
using Fledge.Domain.Services.Birds;
using Fledge.Tests.Infrastructure;
using Hangfire;
using Hangfire.Common;
using Hangfire.States;
using Moq;

namespace Fledge.Tests.Services.Birds
{
    [TestFixture]
    public class BirdServiceIntegrationTests : DatabaseIntegrationTestBase
    {
        private Mock<IBackgroundJobClient> _jobClient = null!;
        private BirdService _birdService = null!;

        protected override Task CustomSetUp()
        {
            _jobClient = new Mock<IBackgroundJobClient>();
            _birdService = new BirdService(DbContext, _jobClient.Object);
            return Task.CompletedTask;
        }

        [Test]
        public async Task GetReserveBirds_ReadyList_ReturnsOnlyThatReservesBirdsByName()
        {
            var reserve = await SeedReadyReserve("way/1");
            var other = await SeedReadyReserve("way/2");
            var wren = await TestDatabaseSeedHelper.SeedSpecies(DbContext, "wren", "Wren");
            var robin = await TestDatabaseSeedHelper.SeedSpecies(DbContext, "robin", "Robin");
            var smew = await TestDatabaseSeedHelper.SeedSpecies(DbContext, "smew", "Smew");
            await TestDatabaseSeedHelper.SeedReserveSpecies(DbContext, reserve.Id, wren.Id, isRegular: false, frequency: 12);
            await TestDatabaseSeedHelper.SeedReserveSpecies(DbContext, reserve.Id, robin.Id, frequency: 90);
            await TestDatabaseSeedHelper.SeedReserveSpecies(DbContext, other.Id, smew.Id);

            var result = await _birdService.GetReserveBirds(reserve.Id);

            using (Assert.EnterMultipleScope())
            {
                Assert.That(result.Success, Is.True);
                Assert.That(result.Value!.IsReady, Is.True);
                Assert.That(result.Value.Birds.Select(bird => bird.Name), Is.EqualTo(new[] { "Robin", "Wren" }));
                Assert.That(result.Value.Birds.Select(bird => bird.IsRegular), Is.EqualTo(new[] { true, false }));
                Assert.That(result.Value.Birds[1].MonthlyFrequency, Is.EqualTo(Enumerable.Repeat(12, 12)));
            }
            _jobClient.VerifyNoOtherCalls();
        }

        [Test]
        public async Task GetReserveBirds_NoListYet_StartsOneJobHoweverOftenItsAsked()
        {
            var reserve = await TestDatabaseSeedHelper.SeedReserve(DbContext);

            var first = await _birdService.GetReserveBirds(reserve.Id);
            await _birdService.GetReserveBirds(reserve.Id);

            Assert.That(first.Value!.IsReady, Is.False);
            Assert.That(first.Value.Birds, Is.Empty);
            VerifyJobs(reserve.Id, Times.Once());
        }

        [Test]
        public async Task GetReserveBirds_LastJobWasLongAgo_TriesAgain()
        {
            var reserve = await TestDatabaseSeedHelper.SeedReserve(DbContext);
            reserve.BirdsRequestedAt = DateTime.UtcNow.AddMinutes(-11);
            await DbContext.SaveChangesAsync();

            await _birdService.GetReserveBirds(reserve.Id);

            VerifyJobs(reserve.Id, Times.Once());
        }

        [Test]
        public async Task GetReserveBirds_UnknownReserve_IsNotFound()
        {
            var result = await _birdService.GetReserveBirds(404);

            Assert.That(result.ErrorType, Is.EqualTo(ResultErrorType.NotFound));
            _jobClient.VerifyNoOtherCalls();
        }

        [Test]
        public async Task GetBirds_Birds_AreInOrderOfName()
        {
            await TestDatabaseSeedHelper.SeedSpecies(DbContext, "wren", "Wren");
            await TestDatabaseSeedHelper.SeedSpecies(DbContext, "robin", "Robin");

            var result = await _birdService.GetBirds();
            var birds = result.Birds;

            Assert.That(birds.Select(bird => bird.Code), Is.EqualTo(new[] { "robin", "wren" }));
            Assert.That(birds[0].Tip, Is.EqualTo("Orange-red face and breast"));
            Assert.That(birds[0].ScientificName, Is.EqualTo("Erithacus rubecula"));
        }

        [Test]
        public async Task GetBirds_LookalikesAndSets_KeepTheirOrder()
        {
            var robin = await TestDatabaseSeedHelper.SeedSpecies(DbContext, "robin", "Robin");
            var wren = await TestDatabaseSeedHelper.SeedSpecies(DbContext, "wren", "Wren");
            DbContext.Lookalikes.Add(new Lookalike
            {
                First = wren,
                Second = robin,
                Note = "Both are small",
                Checks =
                [
                    new LookalikeCheck { Position = 1, What = "The tail", First = "Cocked", Second = "Level" },
                    new LookalikeCheck { Position = 0, What = "The breast", First = "Brown", Second = "Orange" }
                ]
            });
            DbContext.SeasonalSets.Add(new SeasonalSet
            {
                Code = "garden",
                Name = "Garden birds",
                Hint = "Look in a garden",
                Months = [12, 1],
                Species = [new SeasonalSetSpecies { Species = robin, Position = 1 }, new SeasonalSetSpecies { Species = wren, Position = 0 }]
            });
            await DbContext.SaveChangesAsync();

            var result = await _birdService.GetBirds();
            var lookalikes = result.Lookalikes.Single();
            var set = result.Sets.Single();

            using (Assert.EnterMultipleScope())
            {
                Assert.That((lookalikes.First, lookalikes.Second, lookalikes.Note), Is.EqualTo(("wren", "robin", "Both are small")));
                Assert.That(lookalikes.Checks.Select(check => check.What), Is.EqualTo(new[] { "The breast", "The tail" }));
                Assert.That(set.Birds, Is.EqualTo(new[] { "wren", "robin" }));
                Assert.That(set.Months, Is.EqualTo(new[] { 12, 1 }));
            }
        }

        [Test]
        public async Task GetBirdDatasets_Datasets_AreInOrderWithLinks()
        {
            var key = Guid.Parse("4fa7b334-ce0d-4e88-aaae-2e0c138d049e");
            DbContext.BirdDatasets.AddRange(new BirdDataset { Key = Guid.NewGuid(), Title = "Zebra counts" }, new BirdDataset { Key = key, Title = "eBird" });
            await DbContext.SaveChangesAsync();

            var datasets = (await _birdService.GetBirdDatasets()).Datasets;

            Assert.That(datasets.Select(dataset => dataset.Title), Is.EqualTo(new[] { "eBird", "Zebra counts" }));
            Assert.That(datasets[0].Url, Is.EqualTo($"https://www.gbif.org/dataset/{key}"));
        }

        private async Task<Reserve> SeedReadyReserve(string osmReference)
        {
            var reserve = await TestDatabaseSeedHelper.SeedReserve(DbContext, osmReference: osmReference);
            reserve.BirdsImportedAt = DateTime.UtcNow;
            await DbContext.SaveChangesAsync();
            return reserve;
        }

        private void VerifyJobs(int reserveId, Times times)
        {
            _jobClient.Verify(x => x.Create(It.Is<Job>(job => job.Method.Name == "ImportMissingBirdList" && (int)job.Args[0] == reserveId), It.IsAny<IState>()), times);
        }
    }
}
