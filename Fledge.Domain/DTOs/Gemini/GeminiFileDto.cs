namespace Fledge.Domain.DTOs.Gemini
{
    public class GeminiFileDto
    {
        public required string MimeType { get; init; }

        /// <summary>Goes over the wire as base64</summary>
        public required byte[] Data { get; init; }
    }
}
