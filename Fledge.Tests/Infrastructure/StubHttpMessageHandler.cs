using System.Net;
using System.Net.Http.Headers;
using System.Text;

namespace Fledge.Tests.Infrastructure
{
    /// <summary>Gives every request the same answer and remembers what was sent</summary>
    public class StubHttpMessageHandler(HttpStatusCode statusCode, string body) : HttpMessageHandler
    {
        public List<string> RequestBodies { get; } = [];
        public List<Uri> RequestUris { get; } = [];
        public List<HttpRequestHeaders> RequestHeaders { get; } = [];

        protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
        {
            RequestUris.Add(request.RequestUri!);
            RequestHeaders.Add(request.Headers);
            RequestBodies.Add(request.Content == null ? "" : await request.Content.ReadAsStringAsync(cancellationToken));
            return new HttpResponseMessage(statusCode) { Content = new StringContent(body, Encoding.UTF8, "application/json") };
        }
    }
}
