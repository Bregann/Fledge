using System.Net;

namespace Fledge.Domain.Helpers.Gbif
{
    /// <summary>
    /// Keeps to a pace GBIF is happy with. It has no published limit and refuses about a dozen quick requests in a row, so this
    /// leaves a gap before each one, and when it's told there are too many it waits and tries again
    /// </summary>
    public class GbifPacingHandler(TimeProvider timeProvider) : DelegatingHandler
    {
        private const int MaxAttempts = 6;

        private static readonly TimeSpan Gap = TimeSpan.FromMilliseconds(500);

        /// <summary>Doubles after each refusal</summary>
        private static readonly TimeSpan FirstWait = TimeSpan.FromSeconds(5);

        protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
        {
            await Task.Delay(Gap, timeProvider, cancellationToken);

            for (var attempt = 1; ; attempt++)
            {
                // Only GETs come through here, which are safe to send again
                var response = await base.SendAsync(request, cancellationToken);

                if (attempt == MaxAttempts || response.StatusCode is not (HttpStatusCode.TooManyRequests or HttpStatusCode.ServiceUnavailable))
                {
                    return response;
                }

                var wait = response.Headers.RetryAfter?.Delta ?? FirstWait * Math.Pow(2, attempt - 1);
                response.Dispose();
                await Task.Delay(wait, timeProvider, cancellationToken);
            }
        }
    }
}
