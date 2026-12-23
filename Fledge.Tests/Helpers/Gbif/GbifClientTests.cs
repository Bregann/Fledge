using Fledge.Domain.Helpers.Gbif;
using Fledge.Tests.Infrastructure;
using NetTopologySuite.Geometries;
using System.Net;

namespace Fledge.Tests.Helpers.Gbif
{
    [TestFixture]
    public class GbifClientTests
    {
        private static readonly Envelope Area = new(-1.5, -1.25, 53.5, 53.75);

        [Test]
        public async Task GetSpeciesCounts_Answer_ReadsCountsByKey()
        {
            var handler = new StubHttpMessageHandler(HttpStatusCode.OK, """
                { "offset": 0, "limit": 0, "count": 35, "results": [], "facets": [
                  { "field": "SPECIES_KEY", "counts": [{ "name": "2492462", "count": 20 }, { "name": "5231438", "count": 10 }] },
                  { "field": "GENUS_KEY", "counts": [{ "name": "2492461", "count": 25 }] }] }
                """);

            var counts = await CreateClient(handler).GetSpeciesCounts(Area, 2016, 2026, 12);

            Assert.That(counts, Is.EqualTo(new Dictionary<string, int> { ["2492462"] = 20, ["5231438"] = 10, ["2492461"] = 25 }));
        }

        [Test]
        public async Task GetSpeciesCounts_Request_AsksOnlyForCountsWithOpenLicences()
        {
            var handler = new StubHttpMessageHandler(HttpStatusCode.OK, """{ "count": 0, "facets": [] }""");

            await CreateClient(handler).GetSpeciesCounts(Area, 2016, 2026, 12);
            var query = Uri.UnescapeDataString(handler.RequestUris.Single().Query);

            using (Assert.EnterMultipleScope())
            {
                Assert.That(query, Does.Contain("limit=0&"));
                Assert.That(query, Does.Contain("license=CC0_1_0&license=CC_BY_4_0&"));
                Assert.That(query, Does.Not.Contain("NC"));
                Assert.That(query, Does.Contain("year=2016,2026&"));
                Assert.That(query, Does.Contain("month=12&facet=speciesKey&facet=genusKey"));
                Assert.That(query, Does.Contain("POLYGON((-1.5000 53.5000,-1.2500 53.5000,-1.2500 53.7500,-1.5000 53.7500,-1.5000 53.5000))"));
            }
        }

        [Test]
        public async Task GetDatasetCounts_NoRecords_IsEmpty()
        {
            var handler = new StubHttpMessageHandler(HttpStatusCode.OK, """{ "count": 0, "facets": [] }""");

            Assert.That(await CreateClient(handler).GetDatasetCounts(Area, 2016, 2026), Is.Empty);
        }

        [Test]
        public async Task GetDatasetTitle_Answer_ReadsTheTitle()
        {
            var key = Guid.Parse("4fa7b334-ce0d-4e88-aaae-2e0c138d049e");
            var handler = new StubHttpMessageHandler(HttpStatusCode.OK, """{ "title": "EOD - eBird Observation Dataset" }""");

            Assert.That(await CreateClient(handler).GetDatasetTitle(key), Is.EqualTo("EOD - eBird Observation Dataset"));
            Assert.That(handler.RequestUris.Single().AbsolutePath, Is.EqualTo($"/v1/dataset/{key}"));
        }

        [Test]
        public async Task GetSpeciesCounts_AskedTooFast_Throws()
        {
            var client = CreateClient(new StubHttpMessageHandler(HttpStatusCode.TooManyRequests, ""));
            await Assert.ThrowsAsync<HttpRequestException>(() => client.GetSpeciesCounts(Area, 2016, 2026, 1));
        }

        private static GbifClient CreateClient(HttpMessageHandler handler)
        {
            return new GbifClient(new HttpClient(handler) { BaseAddress = new Uri("https://gbif.example.com/") });
        }
    }
}
