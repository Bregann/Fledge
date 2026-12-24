using Fledge.Domain.Helpers.OpenStreetMap;
using Fledge.Tests.Infrastructure;
using System.Net;

namespace Fledge.Tests.Helpers.OpenStreetMap
{
    [TestFixture]
    public class OverpassClientTests
    {
        private const string TwoElements = """
            {
              "elements": [
                { "type": "way", "id": 5, "geometry": [{ "lat": 52.1, "lon": 0.5 }], "tags": { "operator": "RSPB" } },
                { "type": "relation", "id": 7, "members": [{ "type": "way", "ref": 9, "role": "outer", "geometry": [{ "lat": 53.0, "lon": -1.0 }] }] }
              ]
            }
            """;

        [Test]
        public async Task GetElements_WaysAndRelations_AsksForBothInOneRequest()
        {
            var handler = new StubHttpMessageHandler(HttpStatusCode.OK, TwoElements);

            await CreateClient(handler).GetElements(["way/5", "relation/7", "way/6"]);

            Assert.That(handler.RequestBodies, Has.Count.EqualTo(1));
            Assert.That(WebUtility.UrlDecode(handler.RequestBodies[0]), Does.Contain("(way(id:5,6);relation(id:7););out geom;"));
        }

        [Test]
        public async Task GetAreasNear_Place_AsksWhatItsInAndWhatsAround()
        {
            var handler = new StubHttpMessageHandler(HttpStatusCode.OK, TwoElements);

            var elements = await CreateClient(handler).GetAreasNear(longitude: 1.456, latitude: 52.605);

            var query = WebUtility.UrlDecode(handler.RequestBodies.Single());
            using (Assert.EnterMultipleScope())
            {
                Assert.That(elements, Has.Count.EqualTo(2));
                // Overpass has latitude first
                Assert.That(query, Does.Contain("is_in(52.605000,1.456000)->.here;"));
                Assert.That(query, Does.Contain("relation(pivot.here)[\"name\"]"));
                Assert.That(query, Does.Contain("way(around:1000,52.605000,1.456000)[\"name\"]"));
            }
        }

        [Test]
        public async Task GetElements_Answer_ReadsShapesAndTags()
        {
            var elements = await CreateClient(new StubHttpMessageHandler(HttpStatusCode.OK, TwoElements)).GetElements(["way/5", "relation/7"]);

            using (Assert.EnterMultipleScope())
            {
                Assert.That(elements.Select(element => element.Reference), Is.EqualTo(new[] { "way/5", "relation/7" }));
                Assert.That(elements[0].Geometry[0].Lon, Is.EqualTo(0.5));
                Assert.That(elements[0].Tags["operator"], Is.EqualTo("RSPB"));
                Assert.That(elements[1].Members[0].Role, Is.EqualTo("outer"));
                Assert.That(elements[1].Members[0].Geometry[0].Lat, Is.EqualTo(53));
            }
        }

        [Test]
        public async System.Threading.Tasks.Task GetElements_ServerBusy_Throws()
        {
            var client = CreateClient(new StubHttpMessageHandler(HttpStatusCode.TooManyRequests, ""));
            await Assert.ThrowsAsync<HttpRequestException>(() => client.GetElements(["way/5"]));
        }

        [Test]
        public async System.Threading.Tasks.Task GetElements_UnfinishedQuery_Throws()
        {
            var client = CreateClient(new StubHttpMessageHandler(HttpStatusCode.OK, """{ "elements": [], "remark": "runtime error: Query timed out" }"""));
            await Assert.ThrowsAsync<InvalidOperationException>(() => client.GetElements(["way/5"]));
        }

        private static OverpassClient CreateClient(HttpMessageHandler handler)
        {
            return new OverpassClient(new HttpClient(handler) { BaseAddress = new Uri("https://overpass.example.com/") });
        }
    }
}
