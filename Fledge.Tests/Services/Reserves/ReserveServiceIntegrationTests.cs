using Fledge.Domain.Helpers.OpenStreetMap;
using Fledge.Domain.Helpers.Reserves;
using Fledge.Domain.Results;
using Fledge.Domain.Services.Reserves;
using Fledge.Tests.Infrastructure;

namespace Fledge.Tests.Services.Reserves
{
    [TestFixture]
    public class ReserveServiceIntegrationTests : DatabaseIntegrationTestBase
    {
        private ReserveService _service = null!;

        protected override Task CustomSetUp()
        {
            _service = new ReserveService(DbContext, new ReserveShapeHelper(new OsmGeometryHelper()));
            return Task.CompletedTask;
        }

        [Test]
        public async Task GetReserves_SeveralReserves_ReturnsThemByNameWithTheirPins()
        {
            await TestDatabaseSeedHelper.SeedReserve(DbContext, "Wren Wood", "way/1", longitude: -1.5, latitude: 53);
            await TestDatabaseSeedHelper.SeedReserve(DbContext, "Avocet Marsh", "way/2", longitude: 1, latitude: 52);

            var result = await _service.GetReserves();

            using (Assert.EnterMultipleScope())
            {
                Assert.That(result.Reserves.Select(reserve => reserve.Name), Is.EqualTo(new[] { "Avocet Marsh", "Wren Wood" }));
                Assert.That(result.Reserves[1].Longitude, Is.EqualTo(-1.495).Within(0.005));
                Assert.That(result.Reserves[1].Latitude, Is.EqualTo(53.005).Within(0.005));
            }
        }

        [Test]
        public async Task GetReserves_NoneImported_ReturnsAnEmptyList()
        {
            Assert.That((await _service.GetReserves()).Reserves, Is.Empty);
        }

        [Test]
        public async Task GetReserve_ExistingReserve_ReturnsItsDetailsAndBoundary()
        {
            var reserve = await TestDatabaseSeedHelper.SeedReserve(DbContext, "Avocet Marsh", longitude: 1, latitude: 52);

            var result = await _service.GetReserve(reserve.Id);

            using (Assert.EnterMultipleScope())
            {
                Assert.That(result.Success, Is.True);
                Assert.That(result.Value.Name, Is.EqualTo("Avocet Marsh"));
                Assert.That(result.Value.Operator, Is.EqualTo("RSPB"));
                Assert.That(result.Value.Website, Is.EqualTo("https://example.com/marsh"));
                Assert.That(result.Value.IsRoughArea, Is.False);
                // One polygon, one ring, closed, longitude first
                Assert.That(result.Value.Boundary, Has.Length.EqualTo(1));
                Assert.That(result.Value.Boundary[0], Has.Length.EqualTo(1));
                Assert.That(result.Value.Boundary[0][0], Has.Length.EqualTo(5));
                Assert.That(result.Value.Boundary[0][0][0], Is.EqualTo(result.Value.Boundary[0][0][^1]));
                Assert.That(result.Value.Boundary[0][0].Select(point => point[1]), Has.All.InRange(52, 52.01));
            }
        }

        [Test]
        public async Task GetReserve_NotOnOpenStreetMap_SaysItsAreaIsRough()
        {
            var reserve = await TestDatabaseSeedHelper.SeedReserve(DbContext, osmReference: null);

            Assert.That((await _service.GetReserve(reserve.Id)).Value.IsRoughArea, Is.True);
        }

        [Test]
        public async Task GetReserve_UnknownReserve_ReturnsNotFound()
        {
            var result = await _service.GetReserve(999);

            Assert.That(result.ErrorType, Is.EqualTo(ResultErrorType.NotFound));
        }
    }
}
