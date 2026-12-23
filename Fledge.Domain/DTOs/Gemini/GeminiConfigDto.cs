namespace Fledge.Domain.DTOs.Gemini
{
    public class GeminiConfigDto
    {
        public required double Temperature { get; init; }
        public required string ResponseMimeType { get; init; }

        /// <summary>The shape the answer has to have, in Gemini's version of JSON Schema</summary>
        public required object ResponseSchema { get; init; }
    }
}
