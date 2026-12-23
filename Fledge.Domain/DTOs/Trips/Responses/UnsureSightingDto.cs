using Fledge.Domain.Enums;

namespace Fledge.Domain.DTOs.Trips.Responses
{
    public class UnsureSightingDto
    {
        public required Guid Id { get; set; }
        public required DateTime FoundAt { get; set; }
        public required BirdSize? Size { get; set; }
        public required BirdPlace? Place { get; set; }
        public required BirdAction? Action { get; set; }
        public required List<BirdColour> Colours { get; set; }

        /// <summary>The codes of the birds it's between, or empty when it's anything that fits</summary>
        public required List<string> Candidates { get; set; }
    }
}
