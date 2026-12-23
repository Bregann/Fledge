using Fledge.Domain.DTOs.Trips.Requests;
using Fledge.Domain.DTOs.Trips.Responses;
using Fledge.Domain.Results;

namespace Fledge.Domain.Interfaces.Api.Trips
{
    public interface ITripService
    {
        /// <summary>The signed-in user's trips, and what there is to collect at the reserves they went to</summary>
        Task<GetTripsDto> GetTrips();

        /// <summary>
        /// Adds a trip, or replaces it if this change is later than the one that's saved. Returns the trip as it's now saved,
        /// so sending the same one twice is harmless
        /// </summary>
        Task<Result<TripDto>> SaveTrip(SaveTripRequest request);

        /// <summary>Deleting one that's already gone is fine: the device may be asking again after losing its signal</summary>
        Task DeleteTrip(Guid tripId);
    }
}
