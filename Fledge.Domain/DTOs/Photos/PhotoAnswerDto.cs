using Fledge.Domain.DTOs.Photos.Responses;

namespace Fledge.Domain.DTOs.Photos
{
    /// <summary>What Claude says about a photo, before it's checked</summary>
    public class PhotoAnswerDto
    {
        public required List<BirdSuggestionDto> Suggestions { get; init; }
    }
}
