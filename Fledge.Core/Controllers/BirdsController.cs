using Fledge.Core.Extensions;
using Fledge.Domain.DTOs.Birds.Responses;
using Fledge.Domain.Interfaces.Api.Birds;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Fledge.Core.Controllers
{
    [Route("api/[controller]/[action]")]
    [ApiController]
    [Authorize]
    public class BirdsController(IBirdService birdService) : ControllerBase
    {
        [HttpGet("{reserveId}")]
        public async Task<ActionResult<GetReserveBirdsDto>> GetReserveBirds([FromRoute] int reserveId)
        {
            var result = await birdService.GetReserveBirds(reserveId);
            return result.ToActionResult();
        }

        [HttpGet]
        public async Task<GetBirdsDto> GetBirds()
        {
            return await birdService.GetBirds();
        }

        [HttpGet]
        public async Task<GetBirdDatasetsDto> GetBirdDatasets()
        {
            return await birdService.GetBirdDatasets();
        }
    }
}
