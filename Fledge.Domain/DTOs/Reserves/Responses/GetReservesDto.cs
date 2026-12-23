namespace Fledge.Domain.DTOs.Reserves.Responses
{
    public class GetReservesDto
    {
        public required List<ReserveSummaryDto> Reserves { get; set; }
    }
}
