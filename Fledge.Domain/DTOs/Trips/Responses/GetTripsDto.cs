namespace Fledge.Domain.DTOs.Trips.Responses
{
    /// <summary>
    /// Everything someone has found. The app keeps a copy and works out collections and the life list from it, so they're
    /// right with no signal and with trips that haven't been sent yet
    /// </summary>
    public class GetTripsDto
    {
        /// <summary>The latest first</summary>
        public required List<TripDto> Trips { get; set; }

        public required List<VisitedReserveDto> Reserves { get; set; }
    }
}
