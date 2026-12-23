using Fledge.Domain.Enums;
using Fledge.Domain.Helpers.Gemini;
using Fledge.Tests.Infrastructure;
using System.Net;
using System.Text.Json;

namespace Fledge.Tests.Helpers.Gemini
{
    [TestFixture]
    public class GeminiClientTests
    {
        private static readonly byte[] Photo = [1, 2, 3];

        [Test]
        public async Task AskAboutPhoto_Answer_LeavesOutTheModelsThoughts()
        {
            var handler = new StubHttpMessageHandler(HttpStatusCode.OK, """
                { "candidates": [{ "content": { "parts": [{ "text": "Hmm", "thought": true }, { "text": "[1," }, { "text": "2]" }] } }] }
                """);

            var answer = await Ask(handler);

            Assert.That(answer, Is.EqualTo("[1,2]"));
        }

        [Test]
        public async Task AskAboutPhoto_Request_HasThePhotoAndTheSchemaButNotTheKeyInItsAddress()
        {
            var handler = new StubHttpMessageHandler(HttpStatusCode.OK, "{}");

            await Ask(handler);

            var body = JsonDocument.Parse(handler.RequestBodies.Single()).RootElement;
            var parts = body.GetProperty("contents")[0].GetProperty("parts");

            using (Assert.EnterMultipleScope())
            {
                Assert.That(handler.RequestUris.Single().ToString(), Is.EqualTo("https://gemini.example.com/v1beta/models/gemini-flash-latest:generateContent"));
                Assert.That(body.GetProperty("systemInstruction").GetProperty("parts")[0].GetProperty("text").GetString(), Is.EqualTo("Be brief"));
                Assert.That(parts[0].GetProperty("inlineData").GetProperty("mimeType").GetString(), Is.EqualTo("image/jpeg"));
                Assert.That(parts[0].GetProperty("inlineData").GetProperty("data").GetBytesFromBase64(), Is.EqualTo(Photo));
                Assert.That(parts[1].GetProperty("text").GetString(), Is.EqualTo("Which bird?"));
                Assert.That(body.GetProperty("generationConfig").GetProperty("responseSchema").GetProperty("type").GetString(), Is.EqualTo("ARRAY"));
            }
        }

        [Test]
        public async Task AskAboutPhoto_ModelSetting_AsksThatModel()
        {
            var handler = new StubHttpMessageHandler(HttpStatusCode.OK, "{}");

            await Ask(handler, new() { [EnvironmentalSettingEnum.GeminiApiKey] = "key", [EnvironmentalSettingEnum.GeminiModel] = "gemini-test" });

            Assert.That(handler.RequestUris.Single().AbsolutePath, Does.EndWith("/gemini-test:generateContent"));
        }

        [TestCase(HttpStatusCode.TooManyRequests, "{}")]
        [TestCase(HttpStatusCode.OK, "{}")]
        [TestCase(HttpStatusCode.OK, """{ "candidates": [{ "finishReason": "SAFETY" }] }""")]
        [TestCase(HttpStatusCode.OK, "<html>")]
        public async Task AskAboutPhoto_NoAnswer_ReturnsNull(HttpStatusCode statusCode, string body)
        {
            var answer = await Ask(new StubHttpMessageHandler(statusCode, body));

            Assert.That(answer, Is.Null);
        }

        [Test]
        public void IsSetUp_NoKey_IsFalse()
        {
            using (Assert.EnterMultipleScope())
            {
                Assert.That(CreateClient(new StubHttpMessageHandler(HttpStatusCode.OK, "{}"), []).IsSetUp, Is.False);
                Assert.That(CreateClient(new StubHttpMessageHandler(HttpStatusCode.OK, "{}")).IsSetUp, Is.True);
            }
        }

        private static Task<string?> Ask(StubHttpMessageHandler handler, Dictionary<EnvironmentalSettingEnum, string>? settings = null)
        {
            return CreateClient(handler, settings).AskAboutPhoto("Be brief", "Which bird?", Photo, new { type = "ARRAY" });
        }

        private static GeminiClient CreateClient(StubHttpMessageHandler handler, Dictionary<EnvironmentalSettingEnum, string>? settings = null)
        {
            return new GeminiClient(
                new HttpClient(handler) { BaseAddress = new Uri("https://gemini.example.com/") },
                MockFactory.CreateEnvironmentalSettingHelper(settings ?? new() { [EnvironmentalSettingEnum.GeminiApiKey] = "key" }).Object);
        }
    }
}
