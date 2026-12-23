namespace Fledge.Domain.DTOs.Birds
{
    /// <summary>Birds to find at one time of year, at any reserve (Data/seasonalSets.json)</summary>
    public class SeasonalSetDto
    {
        /// <summary>e.g. "winter-wildfowl"</summary>
        public required string Code { get; set; }

        public required string Name { get; set; }

        /// <summary>What they have in common, and where to look</summary>
        public required string Hint { get; set; }

        /// <summary>The months a bird has to be found in to count, first to last, from 1 for January</summary>
        public required List<int> Months { get; set; }

        /// <summary>Their codes, e.g. "wigeon"</summary>
        public required List<string> Birds { get; set; }
    }
}
