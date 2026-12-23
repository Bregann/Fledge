namespace Fledge.Domain.DTOs.Birds
{
    /// <summary>A bird on a reserve's list, before it's saved</summary>
    public class BirdListEntryDto
    {
        public required string SpeciesCode { get; set; }
        public required bool IsRegular { get; set; }

        /// <summary>January first. See ReserveSpecies.MonthlyFrequency</summary>
        public required int[] MonthlyFrequency { get; set; }
    }
}
