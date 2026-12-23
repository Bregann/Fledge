namespace Fledge.Domain.DTOs.Reserves.Responses
{
    /// <summary>Enough for a pin and a line in the list</summary>
    public class ReserveSummaryDto
    {
        public required int Id { get; set; }
        public required string Name { get; set; }
        public required string County { get; set; }
        public required double Latitude { get; set; }
        public required double Longitude { get; set; }
    }
}
