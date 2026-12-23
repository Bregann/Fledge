namespace Fledge.Domain.DTOs.Gemini
{
    /// <summary>Gemini's generateContent (https://ai.google.dev/api/generate-content). Only the parts Fledge uses</summary>
    public class GeminiRequestDto
    {
        public required GeminiContentDto SystemInstruction { get; init; }
        public required List<GeminiContentDto> Contents { get; init; }
        public required GeminiConfigDto GenerationConfig { get; init; }
    }
}
