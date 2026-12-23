namespace Fledge.Domain.DTOs.Photos.Responses
{
    public class SuggestBirdsDto
    {
        /// <summary>Up to three, the best match first. None if there's no bird to be made out</summary>
        public required List<BirdSuggestionDto> Suggestions { get; init; }

        /// <summary>How many birds the photo was checked against</summary>
        public required int BirdCount { get; init; }
    }
}
