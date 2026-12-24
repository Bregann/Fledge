using Fledge.Domain.Enums;

namespace Fledge.Domain.DTOs.Birds
{
    /// <summary>One line of the starter list of birds (Data/Starter/species.json)</summary>
    public class ListedSpeciesDto
    {
        public required string Code { get; set; }
        public required string Name { get; set; }
        public required string ScientificName { get; set; }

        /// <summary>Its key in GBIF's own taxonomy, e.g. "2475532"</summary>
        public required string GbifKey { get; set; }

        /// <summary>Set when GBIF files some of its records here under nothing more exact than its genus. No other bird in it is seen here</summary>
        public string? GbifGenusKey { get; set; }

        public required string Tip { get; set; }
        public required string Description { get; set; }
        public required string Sound { get; set; }

        /// <summary>Nests need keeping quiet, so records from the breeding season are never used</summary>
        public bool Sensitive { get; set; }

        /// <summary>Two when it's between them</summary>
        public required List<BirdSize> Sizes { get; set; }

        /// <summary>What stands out on either sex, in summer or winter</summary>
        public required List<BirdColour> Colours { get; set; }

        public required List<BirdPlace> Places { get; set; }
        public required List<BirdAction> Actions { get; set; }
    }
}
