namespace Fledge.Domain.DTOs.Birds.Responses
{
    public class GetBirdsDto
    {
        public required List<BirdDto> Birds { get; set; }
        public required IReadOnlyList<ListedLookalikesDto> Lookalikes { get; set; }
        public required IReadOnlyList<SeasonalSetDto> Sets { get; set; }
    }
}
