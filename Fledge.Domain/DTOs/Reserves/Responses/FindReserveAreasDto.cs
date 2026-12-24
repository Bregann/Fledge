namespace Fledge.Domain.DTOs.Reserves.Responses
{
    public class FindReserveAreasDto
    {
        /// <summary>The likeliest first</summary>
        public required List<ReserveAreaDto> Areas { get; set; }
    }
}
