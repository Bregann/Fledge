using Fledge.Core.Extensions;
using Fledge.Domain.DTOs.Trips.Requests;
using Fledge.Domain.DTOs.Trips.Responses;
using Fledge.Domain.Interfaces.Api.Trips;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Fledge.Core.Controllers
{
    [Route("api/[controller]/[action]")]
    [ApiController]
    [Authorize]
    public class TripsController(ITripService tripService) : ControllerBase
    {
        [HttpGet]
        public async Task<GetTripsDto> GetTrips()
        {
            return await tripService.GetTrips();
        }

        [HttpPut]
        public async Task<ActionResult<TripDto>> SaveTrip([FromBody] SaveTripRequest request)
        {
            var result = await tripService.SaveTrip(request);
            return result.ToActionResult();
        }

        [HttpDelete("{tripId}")]
        public async Task<ActionResult> DeleteTrip([FromRoute] Guid tripId)
        {
            await tripService.DeleteTrip(tripId);
            return Ok();
        }
    }
}
