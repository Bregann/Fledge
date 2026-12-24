using Anthropic;
using Anthropic.Exceptions;
using Anthropic.Models.Messages;
using Fledge.Domain.Enums;
using Fledge.Domain.Interfaces.Helpers.Claude;
using Fledge.Domain.Interfaces.Helpers.Settings;
using Serilog;
using System.Text.Json;

namespace Fledge.Domain.Helpers.Claude
{
    public class ClaudeClient(HttpClient httpClient, IEnvironmentalSettingHelper environmentalSettingHelper) : IClaudeClient
    {
        private const string DefaultModel = "claude-haiku-5-5";

        // Its thinking counts towards this too, so a tight limit would cut answers short
        private const int MostTokens = 16000;

        // For each try. It's tried again twice when it's busy or can't be reached, all within the app's own wait
        private static readonly TimeSpan _timeout = TimeSpan.FromSeconds(25);

        public bool IsSetUp => environmentalSettingHelper.FindEnvironmentalSettingValue(EnvironmentalSettingEnum.ClaudeApiKey) != null;

        public async Task<string?> AskAboutPhoto(string instructions, string question, byte[] photo, object answerSchema)
        {
            var client = new AnthropicClient
            {
                ApiKey = environmentalSettingHelper.GetEnvironmentalSettingValue(EnvironmentalSettingEnum.ClaudeApiKey),
                BaseUrl = "https://api.anthropic.com",
                HttpClient = httpClient,
                MaxRetries = 2,
                Timeout = _timeout
            };

            var request = new MessageCreateParams
            {
                Model = environmentalSettingHelper.FindEnvironmentalSettingValue(EnvironmentalSettingEnum.ClaudeModel) ?? DefaultModel,
                MaxTokens = MostTokens,
                System = instructions,
                Messages =
                [
                    new UserMessageParam
                    {
                        Content = new List<ContentBlockParam>
                        {
                            new ImageBlockParam { Source = new Base64ImageSource { Data = Convert.ToBase64String(photo), MediaType = MediaType.ImageJpeg } },
                            new TextBlockParam { Text = question }
                        }
                    }
                ],
                OutputConfig = new OutputConfig
                {
                    Effort = Effort.Medium,
                    Format = new JsonOutputFormat { Schema = JsonSerializer.SerializeToElement(answerSchema).Deserialize<Dictionary<string, JsonElement>>()! }
                }
            };

            try
            {
                var response = await client.Messages.Create(request);

                // Anything else was refused or cut short, so its JSON can't be relied on
                if (response.StopReason != "end_turn")
                {
                    Log.Warning($"[Claude] Stopped without an answer: {response.StopReason?.Raw()}");
                    return null;
                }

                return response.Content.Select(block => block.Value).OfType<TextBlock>().LastOrDefault()?.Text;
            }
            catch (AnthropicRateLimitException ex)
            {
                Log.Warning(ex, "[Claude] Over its limit");
                return null;
            }
            catch (AnthropicApiException ex)
            {
                // E.g. a key that's wrong or out of credit. What it says is the quickest way to know which
                Log.Warning(ex, $"[Claude] Answered with HTTP {(int)ex.StatusCode}");
                return null;
            }
            catch (Exception ex) when (ex is AnthropicException or HttpRequestException or OperationCanceledException or JsonException)
            {
                Log.Warning(ex, "[Claude] Couldn't get an answer");
                return null;
            }
        }
    }
}
