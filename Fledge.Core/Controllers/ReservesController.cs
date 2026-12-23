using Fledge.Core.Extensions;
using Fledge.Domain.DTOs.Reserves.Responses;
using Fledge.Domain.Interfaces.Api.Reserves;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Fledge.Core.Controllers
{
    [Route("api/[controller]/[action]")]
    [ApiController]
    [Authorize]
    public class ReservesController(IReserveService reserveService) : ControllerBase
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
    }
}
