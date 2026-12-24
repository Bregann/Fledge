using Fledge.Domain.Enums;
using Fledge.Domain.Helpers.Claude;
using Fledge.Tests.Infrastructure;
using System.Net;
using System.Text.Json;

namespace Fledge.Tests.Helpers.Claude
{
    [TestFixture]
    public class ClaudeClientTests
    {
        private static readonly byte[] Photo = [1, 2, 3];

        [Test]
        public async Task AskAboutPhoto_Answer_LeavesOutTheModelsThoughts()
        {
            var handler = new StubHttpMessageHandler(HttpStatusCode.OK, CreateAnswer("end_turn", """
                { "type": "thinking", "thinking": "Hmm", "signature": "x" }, { "type": "text", "text": "{\"a\":1}", "citations": null }
                """));

            var answer = await Ask(handler);

            Assert.That(answer, Is.EqualTo("""{"a":1}"""));
        }

        [Test]
        public async Task AskAboutPhoto_Request_HasThePhotoAndTheSchemaButNotTheKeyInItsAddress()
        {
            var handler = new StubHttpMessageHandler(HttpStatusCode.OK, CreateAnswer("end_turn", ""));

            await Ask(handler);

            var body = JsonDocument.Parse(handler.RequestBodies.Single()).RootElement;
            var content = body.GetProperty("messages")[0].GetProperty("content");
            var source = content[0].GetProperty("source");
            var format = body.GetProperty("output_config").GetProperty("format");

            using (Assert.EnterMultipleScope())
            {
                Assert.That(handler.RequestUris.Single().ToString(), Is.EqualTo("https://api.anthropic.com/v1/messages"));
                Assert.That(body.GetProperty("model").GetString(), Is.EqualTo("claude-haiku-5-5"));
                Assert.That(body.GetProperty("system").GetString(), Is.EqualTo("Be brief"));
                Assert.That(source.GetProperty("media_type").GetString(), Is.EqualTo("image/jpeg"));
                Assert.That(source.GetProperty("data").GetBytesFromBase64(), Is.EqualTo(Photo));
                Assert.That(content[1].GetProperty("text").GetString(), Is.EqualTo("Which bird?"));
                Assert.That(format.GetProperty("type").GetString(), Is.EqualTo("json_schema"));
                Assert.That(format.GetProperty("schema").GetProperty("type").GetString(), Is.EqualTo("object"));
                // Haiku turns down any request that has one
                Assert.That(body.TryGetProperty("temperature", out _), Is.False);
            }
        }

        [Test]
        public async Task AskAboutPhoto_ModelSetting_AsksThatModel()
        {
            var handler = new StubHttpMessageHandler(HttpStatusCode.OK, CreateAnswer("end_turn", ""));

            await Ask(handler, new() { [EnvironmentalSettingEnum.ClaudeApiKey] = "key", [EnvironmentalSettingEnum.ClaudeModel] = "claude-test" });

            Assert.That(JsonDocument.Parse(handler.RequestBodies.Single()).RootElement.GetProperty("model").GetString(), Is.EqualTo("claude-test"));
        }

        [TestCase("refusal")]
        [TestCase("max_tokens")]
        public async Task AskAboutPhoto_StoppedEarly_ReturnsNull(string stopReason)
        {
            var handler = new StubHttpMessageHandler(HttpStatusCode.OK, CreateAnswer(stopReason, """{ "type": "text", "text": "{\"a\":", "citations": null }"""));

            Assert.That(await Ask(handler), Is.Null);
        }

        [TestCase(429, 3)]
        [TestCase(529, 3)]
        [TestCase(401, 1)]
        public async Task AskAboutPhoto_Fails_TriesAgainOnlyWhenThatCouldHelp(int statusCode, int tries)
        {
            var handler = new StubHttpMessageHandler((HttpStatusCode)statusCode, """{ "type": "error", "error": { "type": "api_error", "message": "No" } }""");

            var answer = await Ask(handler);

            Assert.That(answer, Is.Null);
            Assert.That(handler.RequestUris, Has.Count.EqualTo(tries));
        }

        [Test]
        public async Task AskAboutPhoto_NotJson_ReturnsNull()
        {
            Assert.That(await Ask(new StubHttpMessageHandler(HttpStatusCode.OK, "<html>")), Is.Null);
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

        private static string CreateAnswer(string stopReason, string content)
        {
            return $$"""
                {
                  "id": "msg_1", "type": "message", "role": "assistant", "model": "claude-haiku-5-5", "content": [{{content}}],
                  "stop_reason": "{{stopReason}}", "stop_sequence": null, "usage": { "input_tokens": 1, "output_tokens": 1 }
                }
                """;
        }

        private static Task<string?> Ask(StubHttpMessageHandler handler, Dictionary<EnvironmentalSettingEnum, string>? settings = null)
        {
            return CreateClient(handler, settings).AskAboutPhoto("Be brief", "Which bird?", Photo, new { type = "object", additionalProperties = false });
        }

        private static ClaudeClient CreateClient(StubHttpMessageHandler handler, Dictionary<EnvironmentalSettingEnum, string>? settings = null)
        {
            return new ClaudeClient(
                new HttpClient(handler), MockFactory.CreateEnvironmentalSettingHelper(settings ?? new() { [EnvironmentalSettingEnum.ClaudeApiKey] = "key" }).Object);
        }
    }
}
