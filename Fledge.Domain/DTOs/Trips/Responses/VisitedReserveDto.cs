namespace Fledge.Domain.DTOs.Trips.Responses
{
    public class VisitedReserveDto
    {
        public required int Id { get; set; }

        /// <summary>The codes of the birds that count towards completing its collection</summary>
        public required List<string> Regulars { get; set; }
    }
}
