using Fledge.Domain.Enums;
using Fledge.Domain.Helpers.ProjectMonitor;
using Fledge.Tests.Infrastructure;
using System.Net;

namespace Fledge.Tests.Helpers.ProjectMonitor
{
    [TestFixture]
    public class ProjectMonitorClientTests
    {
        private static readonly Dictionary<EnvironmentalSettingEnum, string> WithKey = new() { [EnvironmentalSettingEnum.ProjectMonitorApiKey] = "monitor-key" };

        [Test]
        public async Task SendHeartbeat_NoKey_SendsNothing()
        {
            var handler = new StubHttpMessageHandler(HttpStatusCode.OK, "");

            await CreateClient(handler, []).SendHeartbeat();

            Assert.That(handler.RequestUris, Is.Empty);
        }

        [Test]
        public async Task SendHeartbeat_Key_ReportsWithIt()
        {
            var handler = new StubHttpMessageHandler(HttpStatusCode.OK, "");

            await CreateClient(handler, WithKey).SendHeartbeat();

            using (Assert.EnterMultipleScope())
            {
                Assert.That(handler.RequestUris.Single().ToString(), Is.EqualTo("http://projectmonitor:8080/api/report"));
                Assert.That(handler.RequestHeaders.Single().GetValues("X-ProjectMonitor-ApiKey"), Is.EqualTo(new[] { "monitor-key" }));
                Assert.That(handler.RequestBodies.Single(), Is.EqualTo("""{"values":{}}"""));
            }
        }

        [Test]
        public async Task SendHeartbeat_Rejected_DoesNotThrow()
        {
            var client = CreateClient(new StubHttpMessageHandler(HttpStatusCode.Unauthorized, ""), WithKey);

            await Assert.DoesNotThrowAsync(client.SendHeartbeat);
        }

        [Test]
        public async Task SendHeartbeat_NotReachable_DoesNotThrow()
        {
            var client = CreateClient(new UnreachableHandler(), WithKey);

            await Assert.DoesNotThrowAsync(client.SendHeartbeat);
        }

        private static ProjectMonitorClient CreateClient(HttpMessageHandler handler, Dictionary<EnvironmentalSettingEnum, string> settings)
        {
            return new ProjectMonitorClient(new HttpClient(handler), MockFactory.CreateEnvironmentalSettingHelper(settings).Object);
        }

        private class UnreachableHandler : HttpMessageHandler
        {
            protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
            {
                throw new HttpRequestException("Name or service not known");
            }
        }
    }
}
