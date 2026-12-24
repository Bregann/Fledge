using Fledge.Domain.Database.Models;
using Fledge.Domain.DTOs.OpenStreetMap;
using Fledge.Domain.DTOs.Reserves.Requests;
using Fledge.Domain.Helpers.OpenStreetMap;
using Fledge.Domain.Helpers.Reserves;
using Fledge.Domain.Interfaces.Helpers.OpenStreetMap;
using Fledge.Domain.Results;
using Fledge.Domain.Services.Reserves;
using Fledge.Tests.Infrastructure;
using Microsoft.EntityFrameworkCore;
using Moq;
using MockFactory = Fledge.Tests.Infrastructure.MockFactory;

namespace Fledge.Tests.Services.Reserves
{
    [TestFixture]
    public class ReserveEditServiceIntegrationTests : DatabaseIntegrationTestBase
    {
        private User _admin = null!;

        protected override async Task CustomSetUp()
        {
            _admin = await TestDatabaseSeedHelper.SeedTestUser(DbContext, "admin", isAdmin: true);
        }

        [Test]
        public async Task EveryChange_NotTheAdmin_IsForbidden()
        {
            var someoneElse = await TestDatabaseSeedHelper.SeedTestUser(DbContext, "someone");
            var reserve = await TestDatabaseSeedHelper.SeedReserve(DbContext);
            var overpassClient = MockFactory.CreateOverpassClient();
            var service = CreateService(overpassClient, someoneElse.Id);

            Result[] results =
            [
                await service.FindReserveAreas(52.6, 1.45),
                await service.AddReserve(CreateCircle()),
                await service.UpdateReserve(new UpdateReserveRequest { Id = reserve.Id, Name = "Mine", County = "Norfolk" }),
                await service.DeleteReserve(reserve.Id)
            ];

            Assert.That(results.Select(result => result.ErrorType), Has.All.EqualTo(ResultErrorType.Forbidden));
            Assert.That(await DbContext.Reserves.AsNoTracking().Select(saved => saved.Name).ToListAsync(), Is.EqualTo(new[] { "Test Marsh" }));
            overpassClient.VerifyNoOtherCalls();
        }

        [Test]
        public async Task FindReserveAreas_SeveralAreas_HasTheLikeliestFirst()
        {
            await TestDatabaseSeedHelper.SeedReserve(DbContext, osmReference: "way/3");
            var service = CreateService(
                CreateNamedWay(1, "Big Wood", new() { ["natural"] = "wood" }, size: 0.03),
                CreateNamedWay(2, "Far Reserve", new() { ["leisure"] = "nature_reserve" }, longitude: 0.03),
                CreateNamedWay(3, "Here Reserve", new() { ["natural"] = "wood", ["leisure"] = "nature_reserve", ["operator"] = "RSPB" }),
                CreateNamedWay(4, "Whole Moor", new() { ["boundary"] = "protected_area" }, size: 0.5),
                new OsmElementDto { Type = "way", Id = 5, Tags = new() { ["name"] = "Only a line" }, Geometry = OsmTestData.CreateLine((0, 52), (0.01, 52)) });

            var result = await service.FindReserveAreas(52.005, 0.005);
            var areas = result.Value.Areas;

            using (Assert.EnterMultipleScope())
            {
                Assert.That(areas.Select(area => area.Name), Is.EqualTo(new[] { "Here Reserve", "Far Reserve", "Big Wood" }));
                Assert.That(areas.Select(area => area.Kind), Is.EqualTo(new[] { "Nature reserve", "Nature reserve", "Wood" }));
                Assert.That(areas.Select(area => area.IsAdded), Is.EqualTo(new[] { true, false, false }));
                Assert.That(areas[0].Osm, Is.EqualTo("way/3"));
                Assert.That(areas[0].Operator, Is.EqualTo("RSPB"));
                Assert.That(areas[0].Boundary[0][0], Has.Length.EqualTo(5));
            }
        }

        [Test]
        public async Task FindReserveAreas_OverpassIsBusy_SaysSo()
        {
            var overpassClient = MockFactory.CreateOverpassClient();
            overpassClient.Setup(x => x.GetAreasNear(It.IsAny<double>(), It.IsAny<double>())).ThrowsAsync(new HttpRequestException("Too busy"));

            var result = await CreateService(overpassClient, _admin.Id).FindReserveAreas(52.6, 1.45);

            Assert.That(result.ErrorType, Is.EqualTo(ResultErrorType.Conflict));
            Assert.That(result.Error, Does.Contain("OpenStreetMap isn't answering"));
        }

        [TestCase(48.8, 2.3)]
        [TestCase(double.NaN, 0)]
        public async Task FindReserveAreas_OutsideTheUk_Fails(double latitude, double longitude)
        {
            Assert.That((await CreateService().FindReserveAreas(latitude, longitude)).ErrorType, Is.EqualTo(ResultErrorType.BadRequest));
        }

        [Test]
        public async Task AddReserve_FromOpenStreetMap_SavesItsOutline()
        {
            var service = CreateService(CreateNamedWay(1, "RSPB Avocet Marsh", new() { ["website"] = "https://example.com/marsh" }));

            var result = await service.AddReserve(new AddReserveRequest { Osm = "way/1", Name = " Avocet Marsh ", County = "Norfolk", Operator = " " });

            var reserve = await DbContext.Reserves.AsNoTracking().SingleAsync();
            using (Assert.EnterMultipleScope())
            {
                Assert.That(result.Value.Id, Is.EqualTo(reserve.Id));
                Assert.That(reserve.OsmReference, Is.EqualTo("way/1"));
                Assert.That(reserve.Name, Is.EqualTo("Avocet Marsh"));
                Assert.That(reserve.Operator, Is.Null);
                Assert.That(reserve.Website, Is.EqualTo("https://example.com/marsh"));
                Assert.That(reserve.AreaHectares, Is.EqualTo(76.1).Within(0.5));
                Assert.That(reserve.BirdsImportedAt, Is.Null);
            }
        }

        [Test]
        public async Task AddReserve_Circle_NeedsNothingFromOpenStreetMap()
        {
            var overpassClient = MockFactory.CreateOverpassClient();

            var result = await CreateService(overpassClient, _admin.Id).AddReserve(CreateCircle());

            var reserve = await DbContext.Reserves.AsNoTracking().SingleAsync();
            Assert.That(result.Success, Is.True);
            Assert.That(reserve.OsmReference, Is.Null);
            Assert.That(reserve.AreaHectares, Is.EqualTo(314).Within(4));
            overpassClient.VerifyNoOtherCalls();
        }

        [Test]
        public async Task AddReserve_AlreadyThere_IsAConflict()
        {
            await TestDatabaseSeedHelper.SeedReserve(DbContext, "Avocet Marsh", "way/1");
            var service = CreateService(OsmTestData.CreateSquareWay(1));

            var sameOutline = await service.AddReserve(new AddReserveRequest { Osm = "way/1", Name = "Another name", County = "Norfolk" });
            var sameName = await service.AddReserve(CreateCircle("Avocet Marsh"));

            Assert.That(new[] { sameOutline.ErrorType, sameName.ErrorType }, Has.All.EqualTo(ResultErrorType.Conflict));
            Assert.That(sameOutline.Error, Is.EqualTo("Avocet Marsh is already in Fledge"));
            Assert.That(await DbContext.Reserves.CountAsync(), Is.EqualTo(1));
        }

        [TestCase("way/2")]
        [TestCase("node/1")]
        [TestCase("way/1);node(1")]
        public async Task AddReserve_NoSuchOutline_Fails(string osm)
        {
            var result = await CreateService(OsmTestData.CreateSquareWay(1)).AddReserve(new AddReserveRequest { Osm = osm, Name = "Avocet Marsh", County = "Norfolk" });

            Assert.That(result.ErrorType, Is.EqualTo(ResultErrorType.BadRequest));
            Assert.That(await DbContext.Reserves.AnyAsync(), Is.False);
        }

        [TestCase(" ", "Norfolk", 1.45, 1)]
        [TestCase("Avocet Marsh", "", 1.45, 1)]
        [TestCase("Avocet Marsh", "Norfolk", null, 1)]
        [TestCase("Avocet Marsh", "Norfolk", 45, 1)]
        [TestCase("Avocet Marsh", "Norfolk", 1.45, 6)]
        [TestCase("Avocet Marsh", "Norfolk", 1.45, null)]
        public async Task AddReserve_DetailsMissingOrWrong_Fails(string name, string county, double? longitude, double? radiusKm)
        {
            var result = await CreateService().AddReserve(new AddReserveRequest { Name = name, County = county, Latitude = 52.6, Longitude = longitude, RadiusKm = radiusKm });

            Assert.That(result.ErrorType, Is.EqualTo(ResultErrorType.BadRequest));
            Assert.That(await DbContext.Reserves.AnyAsync(), Is.False);
        }

        [Test]
        public async Task UpdateReserve_NewDetails_AreSaved()
        {
            var reserve = await TestDatabaseSeedHelper.SeedReserve(DbContext);

            var result = await CreateService().UpdateReserve(new UpdateReserveRequest { Id = reserve.Id, Name = "Our Marsh ", County = "Suffolk", Operator = "" });

            var saved = await DbContext.Reserves.AsNoTracking().SingleAsync();
            Assert.That(result.Success, Is.True);
            Assert.That((saved.Name, saved.County, saved.Operator), Is.EqualTo(("Our Marsh", "Suffolk", (string?)null)));
        }

        [Test]
        public async Task UpdateReserve_NameTooLong_Fails()
        {
            var reserve = await TestDatabaseSeedHelper.SeedReserve(DbContext);

            var result = await CreateService().UpdateReserve(new UpdateReserveRequest { Id = reserve.Id, Name = new string('a', 101), County = "Suffolk" });

            Assert.That(result.ErrorType, Is.EqualTo(ResultErrorType.BadRequest));
        }

        [Test]
        public async Task UpdateAndDelete_UnknownReserve_AreNotFound()
        {
            var updated = await CreateService().UpdateReserve(new UpdateReserveRequest { Id = 404, Name = "Our Marsh", County = "Suffolk" });
            var deleted = await CreateService().DeleteReserve(404);

            Assert.That(new[] { updated.ErrorType, deleted.ErrorType }, Has.All.EqualTo(ResultErrorType.NotFound));
        }

        [Test]
        public async Task DeleteReserve_NobodyHasBeen_TakesItsBirdListToo()
        {
            var reserve = await TestDatabaseSeedHelper.SeedReserve(DbContext);
            var robin = await TestDatabaseSeedHelper.SeedSpecies(DbContext);
            await TestDatabaseSeedHelper.SeedReserveSpecies(DbContext, reserve.Id, robin.Id);
            DbContext.ChangeTracker.Clear();

            var result = await CreateService().DeleteReserve(reserve.Id);

            Assert.That(result.Success, Is.True);
            Assert.That(await DbContext.Reserves.AnyAsync(), Is.False);
            Assert.That(await DbContext.ReserveSpecies.AnyAsync(), Is.False);
        }

        [Test]
        public async Task DeleteReserve_SomeoneHasBeen_KeepsIt()
        {
            var reserve = await TestDatabaseSeedHelper.SeedReserve(DbContext);
            DbContext.Trips.Add(new Trip { Id = Guid.NewGuid(), UserId = _admin.Id, ReserveId = reserve.Id, StartedAt = DateTime.UtcNow, ChangedAt = DateTime.UtcNow, Notes = "" });
            await DbContext.SaveChangesAsync();

            var result = await CreateService().DeleteReserve(reserve.Id);

            Assert.That(result.ErrorType, Is.EqualTo(ResultErrorType.Conflict));
            Assert.That(await DbContext.Reserves.AnyAsync(), Is.True);
        }

        private static AddReserveRequest CreateCircle(string name = "Swallowtail Fen")
        {
            return new AddReserveRequest { Name = name, County = "Norfolk", Latitude = 52.6, Longitude = 1.45, RadiusKm = 1 };
        }

        private static OsmElementDto CreateNamedWay(long id, string name, Dictionary<string, string> tags, double longitude = 0, double size = 0.01)
        {
            return OsmTestData.CreateSquareWay(id, longitude, size: size, tags: new(tags) { ["name"] = name });
        }

        private ReserveEditService CreateService(params OsmElementDto[] elements)
        {
            return CreateService(MockFactory.CreateOverpassClient(elements), _admin.Id);
        }

        private ReserveEditService CreateService(Mock<IOverpassClient> overpassClient, int userId)
        {
            return new ReserveEditService(DbContext, MockFactory.CreateUserContextHelper(userId).Object, overpassClient.Object, new ReserveShapeHelper(new OsmGeometryHelper()));
        }
    }
}
