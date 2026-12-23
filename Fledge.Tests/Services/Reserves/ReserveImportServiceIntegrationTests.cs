using Fledge.Domain.DTOs.OpenStreetMap;
using Fledge.Domain.DTOs.Reserves;
using Fledge.Domain.Helpers.OpenStreetMap;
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

        [Test]
        public async Task ImportReserves_NewReserve_SavesItsDetailsFromTheMap()
        {
            var tags = new Dictionary<string, string> { ["name"] = "RSPB Avocet Marsh", ["operator"] = "The Royal Society", ["website"] = "https://example.com/marsh" };

            await CreateService([Marsh], OsmTestData.CreateSquareWay(1, tags: tags)).ImportReserves();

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
        public async Task ImportReserves_AlreadyImported_UpdatesTheSameRow()
        {
            var existing = await TestDatabaseSeedHelper.SeedReserve(DbContext, "Old name", "way/1");

            await CreateService([Marsh], OsmTestData.CreateSquareWay(1, size: 0.02)).ImportReserves();
            DbContext.ChangeTracker.Clear();

            var reserve = await DbContext.Reserves.SingleAsync();
            using (Assert.EnterMultipleScope())
            {
                Assert.That(reserve.Id, Is.EqualTo(existing.Id));
                Assert.That(reserve.Name, Is.EqualTo("Avocet Marsh"));
                Assert.That(reserve.Boundary.Area, Is.EqualTo(0.0004).Within(1e-9));
                Assert.That(reserve.Website, Is.Null);
            }
        }

        [Test]
        public async Task ImportReserves_DeletedFromTheMap_KeepsWhatItHadAndImportsTheRest()
        {
            await TestDatabaseSeedHelper.SeedReserve(DbContext, "Avocet Marsh", "way/1");

            await CreateService([Marsh, Wood], OsmTestData.CreateSquareWay(2)).ImportReserves();

            Assert.That(await DbContext.Reserves.Select(reserve => reserve.Name).ToListAsync(), Is.EquivalentTo(new[] { "Avocet Marsh", "Wren Wood" }));
        }

        [Test]
        public async Task ImportReserves_BrokenShape_LeavesItOut()
        {
            var broken = new OsmElementDto { Type = "way", Id = 1, Geometry = OsmTestData.CreateLine((0, 52), (0.01, 52)) };

            await CreateService([Marsh], broken).ImportReserves();

            Assert.That(await DbContext.Reserves.AnyAsync(), Is.False);
        }

        [TestCase("javascript:alert(1)")]
        [TestCase("www.example.com")]
        public async Task ImportReserves_WebsiteThatIsNotAWebAddress_LeavesItOut(string website)
        {
            await CreateService([Marsh], OsmTestData.CreateSquareWay(1, tags: new() { ["website"] = website })).ImportReserves();

            Assert.That((await DbContext.Reserves.SingleAsync()).Website, Is.Null);
        }

        [Test]
        public async Task ImportNewReserves_SomeAlreadyImported_OnlyAsksForTheOthers()
        {
            await TestDatabaseSeedHelper.SeedReserve(DbContext, "Avocet Marsh", "way/1");
            var overpassClient = MockFactory.CreateOverpassClient(OsmTestData.CreateSquareWay(1), OsmTestData.CreateSquareWay(2));

            await CreateService([Marsh, Wood], overpassClient).ImportNewReserves();

            overpassClient.Verify(x => x.GetElements(It.Is<IReadOnlyCollection<string>>(references => references.Single() == "way/2")), Times.Once);
            Assert.That(await DbContext.Reserves.CountAsync(), Is.EqualTo(2));
        }

        [Test]
        public async Task ImportNewReserves_NothingNew_LeavesOverpassAlone()
        {
            await TestDatabaseSeedHelper.SeedReserve(DbContext, "Avocet Marsh", "way/1");
            var overpassClient = MockFactory.CreateOverpassClient();

            await CreateService([Marsh], overpassClient).ImportNewReserves();

            overpassClient.VerifyNoOtherCalls();
        }

        private ReserveImportService CreateService(ListedReserveDto[] listed, params OsmElementDto[] elements)
        {
            return CreateService(listed, MockFactory.CreateOverpassClient(elements));
        }

        private ReserveImportService CreateService(ListedReserveDto[] listed, Mock<IOverpassClient> overpassClient)
        {
            return new ReserveImportService(DbContext, MockFactory.CreateReserveListHelper(listed).Object, overpassClient.Object, new OsmGeometryHelper());
        }
    }
}
