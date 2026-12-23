namespace Fledge.Domain.DTOs.Gemini
{
    public class GeminiCandidateDto
    {
        /// <summary>Left out when it stops before saying anything</summary>
        public GeminiContentDto? Content { get; init; }
    }
}
