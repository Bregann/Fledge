namespace Fledge.Domain.DTOs.Birds
{
    /// <summary>Two birds that are easily mixed up, as the starter list and the app have them</summary>
    public class ListedLookalikesDto
    {
        /// <summary>The code of one, e.g. "tufted-duck"</summary>
        public required string First { get; set; }

        public required string Second { get; set; }

        /// <summary>What to look at, the most useful first</summary>
        public required List<LookalikeCheckDto> Checks { get; set; }

        public string? Note { get; set; }
    }
}
