using Fledge.Domain.Enums;

namespace Fledge.Domain.DTOs.Birds.Responses
{
    public class BirdDto
    {
        public required string Code { get; set; }
        public required string Name { get; set; }
        public required string ScientificName { get; set; }
        public required string Tip { get; set; }
        public required string Description { get; set; }

        /// <summary>What it sounds like, e.g. "Whistled 'whee-oo'"</summary>
        public required string Sound { get; set; }

        /// <summary>Left out of the lists from March to August, to keep its nests safe</summary>
        public required bool IsSensitive { get; set; }

        public required List<BirdSize> Sizes { get; set; }
        public required List<BirdColour> Colours { get; set; }
        public required List<BirdPlace> Places { get; set; }
        public required List<BirdAction> Actions { get; set; }
    }
}
