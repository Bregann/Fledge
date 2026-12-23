namespace Fledge.Domain.DTOs.Gemini
{
    public class GeminiPartDto
    {
        public string? Text { get; init; }
        public GeminiFileDto? InlineData { get; init; }

        /// <summary>True for the model's own reasoning, which isn't part of the answer</summary>
        public bool? Thought { get; init; }
    }
}
