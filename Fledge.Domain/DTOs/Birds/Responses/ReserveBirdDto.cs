namespace Fledge.Domain.DTOs.Birds.Responses
{
    public class ReserveBirdDto
    {
        public required string Code { get; set; }
        public required string Name { get; set; }
        public required string Tip { get; set; }

        /// <summary>One of the birds that count towards completing the reserve's collection</summary>
        public required bool IsRegular { get; set; }

        /// <summary>January first, each a percentage of that month's most reported bird</summary>
        public required int[] MonthlyFrequency { get; set; }
    }
}
