using Fledge.Core.Extensions;
using Fledge.Domain.DTOs.Reserves.Requests;
using Fledge.Domain.DTOs.Reserves.Responses;
using Fledge.Domain.Interfaces.Api.Reserves;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Fledge.Core.Controllers
{
    [Route("api/[controller]/[action]")]
    [ApiController]
    [Authorize]
    public class ReservesController(IReserveService reserveService, IReserveEditService reserveEditService) : ControllerBase
    {
        [HttpGet]
        public async Task<GetReservesDto> GetReserves()
        {
            return await reserveService.GetReserves();
        }

        [HttpGet("{reserveId}")]
        public async Task<ActionResult<GetReserveDto>> GetReserve([FromRoute] int reserveId)
        {
            var result = await reserveService.GetReserve(reserveId);
            return result.ToActionResult();
        }

        [HttpGet]
        public async Task<ActionResult<FindReserveAreasDto>> FindReserveAreas([FromQuery] double latitude, [FromQuery] double longitude)
        {
            var result = await reserveEditService.FindReserveAreas(latitude, longitude);
            return result.ToActionResult();
        }

        [HttpPost]
        public async Task<ActionResult<AddReserveDto>> AddReserve([FromBody] AddReserveRequest request)
        {
            var result = await reserveEditService.AddReserve(request);
            return result.ToActionResult();
        }

        [HttpPut]
        public async Task<ActionResult> UpdateReserve([FromBody] UpdateReserveRequest request)
        {
            var result = await reserveEditService.UpdateReserve(request);
            return result.ToActionResult();
        }

        [HttpDelete("{reserveId}")]
        public async Task<ActionResult> DeleteReserve([FromRoute] int reserveId)
        {
            var result = await reserveEditService.DeleteReserve(reserveId);
            return result.ToActionResult();
        }
    }
}
