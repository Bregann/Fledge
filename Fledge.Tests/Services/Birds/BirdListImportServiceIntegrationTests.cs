using Fledge.Domain.Helpers.Birds;
using Fledge.Domain.Helpers.Database;
using Fledge.Domain.Interfaces.Helpers.Gbif;
using Fledge.Domain.Services.Birds;
using Fledge.Tests.Infrastructure;
using Microsoft.EntityFrameworkCore;
using Moq;
using NetTopologySuite.Geometries;
using MockFactory = Fledge.Tests.Infrastructure.MockFactory;

namespace Fledge.Tests.Services.Birds
{
    [TestFixture]
    public class BirdListImportServiceIntegrationTests : DatabaseIntegrationTestBase
    {
        private static readonly Guid DatasetKey = Guid.Parse("4fa7b334-ce0d-4e88-aaae-2e0c138d049e");

        protected override async Task CustomSetUp()
        {
            await TestDatabaseSeedHelper.SeedSpecies(DbContext, "robin", "Robin");
            await TestDatabaseSeedHelper.SeedSpecies(DbContext, "wren", "Wren");
        }

        [Test]
        public async Task ImportBirdLists_NewReserve_SavesItsBirds()
        {
            var reserve = await TestDatabaseSeedHelper.SeedReserve(DbContext);

            await CreateService(CreateGbifClient()).ImportBirdLists();

            var birds = await DbContext.ReserveSpecies.OrderBy(bird => bird.Species.Code).ToListAsync();
            var saved = await DbContext.Reserves.AsNoTracking().SingleAsync();

            using (Assert.EnterMultipleScope())
            {
                Assert.That(birds.Select(bird => bird.Species.Code), Is.EqualTo(new[] { "robin", "wren" }));
                Assert.That(birds.Select(bird => bird.ReserveId), Has.All.EqualTo(reserve.Id));
                Assert.That(birds.Select(bird => bird.IsRegular), Is.EqualTo(new[] { true, false }));
                Assert.That(birds[0].MonthlyFrequency, Is.EqualTo(Enumerable.Repeat(97, 12)));
                Assert.That(saved.BirdsImportedAt, Is.EqualTo(DateTime.UtcNow).Within(TimeSpan.FromMinutes(1)));
                Assert.That(saved.BirdsIncludeSurroundings, Is.False);
                Assert.That((await DbContext.BirdDatasets.SingleAsync()).Title, Is.EqualTo($"Dataset {DatasetKey}"));
            }
        }

        [Test]
        public async Task ImportBirdLists_WhileAnotherIsRunning_LeavesItToThatOne()
        {
            await TestDatabaseSeedHelper.SeedReserve(DbContext);
            var gbifClient = CreateGbifClient();
            await using var otherContext = CreateDbContext();

            await new DatabaseLockHelper(otherContext).TryRunAlone("ImportBirdLists", () => CreateService(gbifClient).ImportBirdLists());

            gbifClient.VerifyNoOtherCalls();
        }

        [Test]
        public async Task ImportBirdLists_Area_ReachesALittlePastTheBoundary()
        {
            await TestDatabaseSeedHelper.SeedReserve(DbContext, longitude: 0, latitude: 52);
            var gbifClient = CreateGbifClient();

            await CreateService(gbifClient).ImportBirdLists();

            // 500 m is 0.0045 degrees of latitude, and further round in longitude
            gbifClient.Verify(x => x.GetSpeciesCounts(
                It.Is<Envelope>(area => Math.Abs(area.MinY - 51.9955) < 0.0001 && Math.Abs(area.MaxY - 52.0145) < 0.0001 && Math.Abs(area.MinX + 0.0073) < 0.0001),
                DateTime.UtcNow.Year - 10, DateTime.UtcNow.Year, It.IsAny<int>()), Times.Exactly(12));
        }

        [Test]
        public async Task ImportBirdLists_FewRecords_IncludesTheSurroundings()
        {
            await TestDatabaseSeedHelper.SeedReserve(DbContext, latitude: 52);
            var gbifClient = CreateGbifClient(records: 2999);

            await CreateService(gbifClient).ImportBirdLists();

            Assert.That((await DbContext.Reserves.AsNoTracking().SingleAsync()).BirdsIncludeSurroundings, Is.True);
            gbifClient.Verify(x => x.GetSpeciesCounts(
                It.Is<Envelope>(area => Math.Abs(area.MinY - 51.9551) < 0.0001), It.IsAny<int>(), It.IsAny<int>(), It.IsAny<int>()), Times.Exactly(12));
        }

        [Test]
        public async Task ImportBirdLists_RecentList_IsLeftAlone()
        {
            await SeedReserveWithBirds(importedDaysAgo: 29);
            var gbifClient = CreateGbifClient();

            await CreateService(gbifClient).ImportBirdLists();

            gbifClient.VerifyNoOtherCalls();
        }

        [Test]
        public async Task ImportBirdLists_OldList_IsReplaced()
        {
            await SeedReserveWithBirds(importedDaysAgo: 31);

            await CreateService(CreateGbifClient(new() { ["key-wren"] = 97 })).ImportBirdLists();

            Assert.That(await DbContext.ReserveSpecies.Select(bird => bird.Species.Code).ToListAsync(), Is.EqualTo(new[] { "wren" }));
        }

        [Test]
        public async Task ImportBirdLists_GbifStopsAnswering_KeepsTheListsAlreadyMade()
        {
            await TestDatabaseSeedHelper.SeedReserve(DbContext, "First Marsh", "way/1");
            await TestDatabaseSeedHelper.SeedReserve(DbContext, "Second Marsh", "way/2");
            var gbifClient = CreateGbifClient();
            gbifClient.SetupSequence(x => x.GetDatasetCounts(It.IsAny<Envelope>(), It.IsAny<int>(), It.IsAny<int>()))
                .ReturnsAsync(new Dictionary<Guid, int> { [DatasetKey] = 50_000 })
                .ThrowsAsync(new HttpRequestException("Too many requests"));

            await Assert.ThrowsAsync<HttpRequestException>(() => CreateService(gbifClient).ImportBirdLists());

            var reserves = await DbContext.Reserves.AsNoTracking().OrderBy(reserve => reserve.Name).ToListAsync();
            Assert.That(reserves[0].BirdsImportedAt, Is.Not.Null);
            Assert.That(reserves[1].BirdsImportedAt, Is.Null);
            Assert.That(await DbContext.ReserveSpecies.Select(bird => bird.ReserveId).Distinct().ToListAsync(), Is.EqualTo(new[] { reserves[0].Id }));
        }

        [Test]
        public async Task ImportBirdLists_AnotherImportSavesTheDatasetFirst_StillMakesTheList()
        {
            await TestDatabaseSeedHelper.SeedReserve(DbContext);
            var gbifClient = CreateGbifClient();
            gbifClient.Setup(x => x.GetDatasetTitle(DatasetKey)).Returns(async () =>
            {
                await DbContext.Database.ExecuteSqlAsync($"INSERT INTO \"BirdDatasets\" (\"Key\", \"Title\") VALUES ({DatasetKey}, 'eBird')");
                return "eBird";
            });

            await CreateService(gbifClient).ImportBirdLists();

            Assert.That(await DbContext.BirdDatasets.CountAsync(), Is.EqualTo(1));
            Assert.That(await DbContext.ReserveSpecies.CountAsync(), Is.EqualTo(2));
        }

        [Test]
        public async Task ImportMissingBirdList_NoList_MakesOnlyThatOne()
        {
            var reserve = await TestDatabaseSeedHelper.SeedReserve(DbContext, "First Marsh", "way/1");
            await TestDatabaseSeedHelper.SeedReserve(DbContext, "Second Marsh", "way/2");

            await CreateService(CreateGbifClient()).ImportMissingBirdList(reserve.Id);

            Assert.That(await DbContext.ReserveSpecies.Select(bird => bird.ReserveId).Distinct().ToListAsync(), Is.EqualTo(new[] { reserve.Id }));
        }

        [Test]
        public async Task ImportMissingBirdList_AlreadyMade_AsksForNothing()
        {
            var reserveId = await SeedReserveWithBirds(importedDaysAgo: 100);
            var gbifClient = CreateGbifClient();

            await CreateService(gbifClient).ImportMissingBirdList(reserveId);

            gbifClient.VerifyNoOtherCalls();
        }

        private BirdListImportService CreateService(Mock<IGbifClient> gbifClient)
        {
            var listHelper = MockFactory.CreateSpeciesListHelper(BirdTestData.CreateListedSpecies("robin"), BirdTestData.CreateListedSpecies("wren"));
            return new BirdListImportService(DbContext, gbifClient.Object, new BirdListHelper(listHelper.Object), new DatabaseLockHelper(DbContext));
        }

        private static Mock<IGbifClient> CreateGbifClient(Dictionary<string, int>? speciesCounts = null, int records = 50_000)
        {
            return MockFactory.CreateGbifClient(speciesCounts ?? new() { ["key-robin"] = 97, ["key-wren"] = 5 }, DatasetKey, records);
        }

        private async Task<int> SeedReserveWithBirds(int importedDaysAgo)
        {
            var reserve = await TestDatabaseSeedHelper.SeedReserve(DbContext);
            reserve.BirdsImportedAt = DateTime.UtcNow.AddDays(-importedDaysAgo);
            var robin = await DbContext.Species.SingleAsync(species => species.Code == "robin");
            await TestDatabaseSeedHelper.SeedReserveSpecies(DbContext, reserve.Id, robin.Id);
            return reserve.Id;
        }
    }
}
