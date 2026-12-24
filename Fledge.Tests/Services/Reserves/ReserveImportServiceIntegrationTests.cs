using Fledge.Domain.DTOs.OpenStreetMap;
using Fledge.Domain.DTOs.Reserves;
using Fledge.Domain.Helpers.OpenStreetMap;
using Fledge.Domain.Helpers.Reserves;
using Fledge.Domain.Interfaces.Helpers.OpenStreetMap;
using Fledge.Domain.Services.Reserves;
using Fledge.Tests.Infrastructure;
using Microsoft.EntityFrameworkCore;
using Moq;
using MockFactory = Fledge.Tests.Infrastructure.MockFactory;

namespace Fledge.Tests.Services.Reserves
{
    [TestFixture]
    public class ReserveImportServiceIntegrationTests : DatabaseIntegrationTestBase
    {
        private static readonly ListedReserveDto Marsh = new() { Osm = "way/1", Name = "Avocet Marsh", County = "Norfolk", Operator = "RSPB" };
        private static readonly ListedReserveDto Wood = new() { Osm = "way/2", Name = "Wren Wood", County = "Kent", Operator = "Kent Wildlife Trust" };
        private static readonly ListedReserveDto Fen = new() { Latitude = 52.6, Longitude = 1.45, RadiusKm = 1, Name = "Swallowtail Fen", County = "Norfolk" };

        [Test]
        public async Task AddStarterReserves_NewReserve_SavesItsDetailsFromTheMap()
        {
            var tags = new Dictionary<string, string> { ["name"] = "RSPB Avocet Marsh", ["operator"] = "The Royal Society", ["website"] = "https://example.com/marsh" };

            await CreateService([Marsh], OsmTestData.CreateSquareWay(1, tags: tags)).AddStarterReserves();

            var reserve = await DbContext.Reserves.SingleAsync();
            using (Assert.EnterMultipleScope())
            {
                // Our own name and operator, not OpenStreetMap's
                Assert.That(reserve.Name, Is.EqualTo("Avocet Marsh"));
                Assert.That(reserve.County, Is.EqualTo("Norfolk"));
                Assert.That(reserve.Operator, Is.EqualTo("RSPB"));
                Assert.That(reserve.Website, Is.EqualTo("https://example.com/marsh"));
                Assert.That(reserve.AreaHectares, Is.EqualTo(76.1).Within(0.5));
                Assert.That(reserve.Boundary.Contains(reserve.Location), Is.True);
                Assert.That(reserve.ImportedAt, Is.EqualTo(DateTime.UtcNow).Within(TimeSpan.FromMinutes(1)));
            }
        }

        [Test]
        public async Task AddStarterReserves_NoOutline_GetsACircle()
        {
            await CreateService([Fen]).AddStarterReserves();

            var reserve = await DbContext.Reserves.SingleAsync();
            using (Assert.EnterMultipleScope())
            {
                Assert.That(reserve.OsmReference, Is.Null);
                Assert.That(reserve.Operator, Is.Null);
                Assert.That(reserve.Location.X, Is.EqualTo(1.45).Within(0.001));
                Assert.That(reserve.Location.Y, Is.EqualTo(52.6).Within(0.001));
                // Pi square kilometres
                Assert.That(reserve.AreaHectares, Is.EqualTo(314).Within(4));
            }
        }

        [Test]
        public async Task AddStarterReserves_OverpassIsDown_KeepsTheCirclesAndTriesTheRestAgain()
        {
            var overpassClient = MockFactory.CreateOverpassClient();
            overpassClient.Setup(x => x.GetElements(It.IsAny<IReadOnlyCollection<string>>())).ThrowsAsync(new HttpRequestException("Too busy"));
            await Assert.ThrowsAsync<HttpRequestException>(() => CreateService([Marsh, Fen], overpassClient).AddStarterReserves());

            await CreateService([Marsh, Fen], OsmTestData.CreateSquareWay(1)).AddStarterReserves();

            Assert.That(await GetNames(), Is.EquivalentTo(new[] { "Avocet Marsh", "Swallowtail Fen" }));
        }

        [Test]
        public async Task AddStarterReserves_ChangedAndRemovedSince_StayThatWay()
        {
            var elements = new[] { OsmTestData.CreateSquareWay(1), OsmTestData.CreateSquareWay(2) };
            await CreateService([Marsh, Wood, Fen], elements).AddStarterReserves();
            await DbContext.Reserves.Where(reserve => reserve.Name == "Avocet Marsh").ExecuteUpdateAsync(update => update.SetProperty(reserve => reserve.Name, "Our Marsh"));
            await DbContext.Reserves.Where(reserve => reserve.Name != "Our Marsh").ExecuteDeleteAsync();

            await CreateService([Marsh, Wood, Fen], elements).AddStarterReserves();

            Assert.That(await GetNames(), Is.EqualTo(new[] { "Our Marsh" }));
        }

        [Test]
        public async Task AddStarterReserves_BrokenShape_LeavesItOut()
        {
            var broken = new OsmElementDto { Type = "way", Id = 1, Geometry = OsmTestData.CreateLine((0, 52), (0.01, 52)) };

            await CreateService([Marsh], broken).AddStarterReserves();

            Assert.That(await DbContext.Reserves.AnyAsync(), Is.False);
        }

        [TestCase("javascript:alert(1)")]
        [TestCase("www.example.com")]
        public async Task AddStarterReserves_WebsiteThatIsNotAWebAddress_LeavesItOut(string website)
        {
            await CreateService([Marsh], OsmTestData.CreateSquareWay(1, tags: new() { ["website"] = website })).AddStarterReserves();

            Assert.That((await DbContext.Reserves.SingleAsync()).Website, Is.Null);
        }

        [Test]
        public async Task AddStarterReserves_AlreadyInTheDatabase_OnlyAsksForTheOthers()
        {
            await TestDatabaseSeedHelper.SeedReserve(DbContext, "Our Marsh", "way/1");
            var overpassClient = MockFactory.CreateOverpassClient(OsmTestData.CreateSquareWay(1), OsmTestData.CreateSquareWay(2));

            await CreateService([Marsh, Wood], overpassClient).AddStarterReserves();

            overpassClient.Verify(x => x.GetElements(It.Is<IReadOnlyCollection<string>>(references => references.Single() == "way/2")), Times.Once);
            Assert.That(await GetNames(), Is.EquivalentTo(new[] { "Our Marsh", "Wren Wood" }));
        }

        [Test]
        public async Task AddStarterReserves_NothingNew_LeavesOverpassAlone()
        {
            await TestDatabaseSeedHelper.SeedReserve(DbContext, "Avocet Marsh", "way/1");
            var overpassClient = MockFactory.CreateOverpassClient();

            await CreateService([Marsh], overpassClient).AddStarterReserves();

            overpassClient.VerifyNoOtherCalls();
        }

        [Test]
        public async Task RefreshBoundaries_ChangedOnTheMap_UpdatesOnlyWhatTheMapKnows()
        {
            var existing = await TestDatabaseSeedHelper.SeedReserve(DbContext, "Our Marsh", "way/1");

            await CreateService([Marsh], OsmTestData.CreateSquareWay(1, size: 0.02, tags: new() { ["name"] = "Another name" })).RefreshBoundaries();
            DbContext.ChangeTracker.Clear();

            var reserve = await DbContext.Reserves.SingleAsync();
            using (Assert.EnterMultipleScope())
            {
                Assert.That(reserve.Id, Is.EqualTo(existing.Id));
                Assert.That(reserve.Name, Is.EqualTo("Our Marsh"));
                Assert.That(reserve.Operator, Is.EqualTo("RSPB"));
                Assert.That(reserve.Boundary.Area, Is.EqualTo(0.0004).Within(1e-9));
                Assert.That(reserve.Website, Is.Null);
            }
        }

        [Test]
        public async Task RefreshBoundaries_DeletedFromTheMap_KeepsWhatItHad()
        {
            await TestDatabaseSeedHelper.SeedReserve(DbContext, "Avocet Marsh", "way/1");

            await CreateService([]).RefreshBoundaries();
            DbContext.ChangeTracker.Clear();

            Assert.That((await DbContext.Reserves.SingleAsync()).AreaHectares, Is.EqualTo(76));
        }

        [Test]
        public async Task RefreshBoundaries_Circles_AreNotAskedFor()
        {
            await TestDatabaseSeedHelper.SeedReserve(DbContext, osmReference: null);
            var overpassClient = MockFactory.CreateOverpassClient();

            await CreateService([], overpassClient).RefreshBoundaries();

            overpassClient.VerifyNoOtherCalls();
        }

        private Task<List<string>> GetNames()
        {
            return DbContext.Reserves.Select(reserve => reserve.Name).ToListAsync();
        }

        private ReserveImportService CreateService(ListedReserveDto[] listed, params OsmElementDto[] elements)
        {
            return CreateService(listed, MockFactory.CreateOverpassClient(elements));
        }

        private ReserveImportService CreateService(ListedReserveDto[] listed, Mock<IOverpassClient> overpassClient)
        {
            return new ReserveImportService(
                DbContext, MockFactory.CreateStarterListHelper(reserves: listed).Object, overpassClient.Object, new ReserveShapeHelper(new OsmGeometryHelper()));
        }
    }
}
