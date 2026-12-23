namespace Fledge.Domain.DTOs.Gemini
{
    public class GeminiResponseDto
    {
        /// <summary>None when it refuses the request</summary>
        public List<GeminiCandidateDto> Candidates { get; init; } = [];
    }
}
