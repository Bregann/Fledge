using Fledge.Domain.Helpers.Gbif;
using Fledge.Tests.Infrastructure;
using System.Net;
using System.Net.Http.Headers;

namespace Fledge.Tests.Helpers.Gbif
{
    [TestFixture]
    public class GbifPacingHandlerTests
    {
        private readonly InstantTimeProvider _timeProvider = new();

        [SetUp]
        public void SetUp()
        {
            _timeProvider.Waits.Clear();
        }

        [Test]
        public async Task SendAsync_Accepted_OnlyLeavesTheGap()
        {
            var response = await Send(new HttpResponseMessage(HttpStatusCode.OK));

            Assert.That(response.StatusCode, Is.EqualTo(HttpStatusCode.OK));
            Assert.That(_timeProvider.Waits, Is.EqualTo(new[] { TimeSpan.FromSeconds(0.5) }));
        }

        [Test]
        public async Task SendAsync_TooManyRequests_WaitsLongerEachTimeAndTriesAgain()
        {
            var response = await Send(new(HttpStatusCode.TooManyRequests), new(HttpStatusCode.TooManyRequests), new(HttpStatusCode.OK));

            Assert.That(response.StatusCode, Is.EqualTo(HttpStatusCode.OK));
            Assert.That(_timeProvider.Waits, Is.EqualTo(new[] { TimeSpan.FromSeconds(0.5), TimeSpan.FromSeconds(5), TimeSpan.FromSeconds(10) }));
        }

        [Test]
        public async Task SendAsync_ToldHowLongToWait_WaitsThatLong()
        {
            var refusal = new HttpResponseMessage(HttpStatusCode.TooManyRequests);
            refusal.Headers.RetryAfter = new RetryConditionHeaderValue(TimeSpan.FromSeconds(42));

            await Send(refusal, new(HttpStatusCode.OK));

            Assert.That(_timeProvider.Waits, Does.Contain(TimeSpan.FromSeconds(42)));
        }

        [Test]
        public async Task SendAsync_AlwaysRefused_GivesUp()
        {
            var response = await Send([.. Enumerable.Range(0, 6).Select(_ => new HttpResponseMessage(HttpStatusCode.TooManyRequests))]);

            Assert.That(response.StatusCode, Is.EqualTo(HttpStatusCode.TooManyRequests));
        }

        [Test]
        public async Task SendAsync_AnotherError_IsNotTriedAgain()
        {
            var response = await Send(new HttpResponseMessage(HttpStatusCode.BadRequest));

            Assert.That(response.StatusCode, Is.EqualTo(HttpStatusCode.BadRequest));
        }

        /// <summary>Sends one request that gets these answers in turn. Asking for more answers than these fails</summary>
        private async Task<HttpResponseMessage> Send(params HttpResponseMessage[] answers)
        {
            using var client = new HttpClient(new GbifPacingHandler(_timeProvider) { InnerHandler = new QueuedHandler(new Queue<HttpResponseMessage>(answers)) });
            return await client.GetAsync("https://gbif.example.com/");
        }

        private class QueuedHandler(Queue<HttpResponseMessage> answers) : HttpMessageHandler
        {
            protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
            {
                return Task.FromResult(answers.Dequeue());
            }
        }
    }
}
