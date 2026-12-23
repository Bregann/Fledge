namespace Fledge.Domain.DTOs.Birds.Responses
{
    public class GetReserveBirdsDto
    {
        /// <summary>False while the list is being made. Ask again in a few seconds</summary>
        public required bool IsReady { get; set; }

        public required bool IncludesSurroundings { get; set; }
        public required List<ReserveBirdDto> Birds { get; set; }
    }
}
