using Fledge.Domain.DTOs.Gemini;
using Fledge.Domain.Enums;
using Fledge.Domain.Interfaces.Helpers.Gemini;
using Fledge.Domain.Interfaces.Helpers.Settings;
using Serilog;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace Fledge.Domain.Helpers.Gemini
{
    public class GeminiClient(HttpClient httpClient, IEnvironmentalSettingHelper environmentalSettingHelper) : IGeminiClient
    {
        private const string DefaultModel = "gemini-flash-latest";

        private static readonly JsonSerializerOptions _jsonOptions = new(JsonSerializerDefaults.Web)
        {
            DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull
        };

        public bool IsSetUp => environmentalSettingHelper.FindEnvironmentalSettingValue(EnvironmentalSettingEnum.GeminiApiKey) != null;

        public async Task<string?> AskAboutPhoto(string instructions, string question, byte[] photo, object answerSchema)
        {
            var model = environmentalSettingHelper.FindEnvironmentalSettingValue(EnvironmentalSettingEnum.GeminiModel) ?? DefaultModel;
            var body = new GeminiRequestDto
            {
                SystemInstruction = new GeminiContentDto { Parts = [new GeminiPartDto { Text = instructions }] },
                Contents =
                [
                    new GeminiContentDto
                    {
                        Role = "user",
                        Parts = [new GeminiPartDto { InlineData = new GeminiFileDto { MimeType = "image/jpeg", Data = photo } }, new GeminiPartDto { Text = question }]
                    }
                ],
                GenerationConfig = new GeminiConfigDto { Temperature = 0.2, ResponseMimeType = "application/json", ResponseSchema = answerSchema }
            };

            using var request = new HttpRequestMessage(HttpMethod.Post, $"v1beta/models/{Uri.EscapeDataString(model)}:generateContent")
            {
                Content = JsonContent.Create(body, options: _jsonOptions)
            };
            // In a header, because addresses end up in logs
            request.Headers.Add("x-goog-api-key", environmentalSettingHelper.GetEnvironmentalSettingValue(EnvironmentalSettingEnum.GeminiApiKey));

            try
            {
                using var response = await httpClient.SendAsync(request);

                if (!response.IsSuccessStatusCode)
                {
                    Log.Warning($"[Gemini] Answered with HTTP {(int)response.StatusCode}");
                    return null;
                }

                var answer = await response.Content.ReadFromJsonAsync<GeminiResponseDto>(_jsonOptions);
                var parts = answer?.Candidates.FirstOrDefault()?.Content?.Parts ?? [];
                var text = string.Concat(parts.Where(part => part.Thought != true).Select(part => part.Text));

                return text.Length > 0 ? text : null;
            }
            catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or JsonException)
            {
                Log.Warning(ex, "[Gemini] Couldn't get an answer");
                return null;
            }
        }
    }
}
