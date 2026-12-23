using Fledge.Domain.Enums;

namespace Fledge.Domain.DTOs.Photos.Responses
{
    public class BirdSuggestionDto
    {
        public required string Code { get; init; }
        public required BirdMatch Match { get; init; }

        /// <summary>What in the photo fits the bird, and what doesn't</summary>
        public required string Reason { get; init; }
    }
}
