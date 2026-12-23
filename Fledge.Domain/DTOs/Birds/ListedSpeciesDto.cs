namespace Fledge.Domain.DTOs.Birds
{
    /// <summary>One line of the species list (Data/species.json)</summary>
    public class ListedSpeciesDto
    {
        public required string Code { get; set; }
        public required string Name { get; set; }
        public required string ScientificName { get; set; }

        /// <summary>Its key in GBIF's own taxonomy, e.g. "2475532"</summary>
        public required string GbifKey { get; set; }

        public required string Tip { get; set; }
        public required string Description { get; set; }

        /// <summary>Nests need keeping quiet, so records from the breeding season are never used</summary>
        public bool Sensitive { get; set; }
    }
}
