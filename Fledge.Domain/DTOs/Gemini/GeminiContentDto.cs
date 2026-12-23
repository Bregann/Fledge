namespace Fledge.Domain.DTOs.Gemini
{
    public class GeminiContentDto
    {
        public string? Role { get; init; }
        public List<GeminiPartDto> Parts { get; init; } = [];
    }
}
