using Fledge.Core.Extensions;
using Fledge.Domain.DTOs.Photos.Requests;
using Fledge.Domain.DTOs.Photos.Responses;
using Fledge.Domain.Enums;
using Fledge.Domain.Interfaces.Api.Photos;
using Fledge.Domain.Interfaces.Helpers.Photos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace Fledge.Core.Controllers
{
    [Route("api/[controller]/[action]")]
    [ApiController]
    [Authorize]
    public class PhotosController(IPhotoService photoService, IBirdSuggestionService birdSuggestionService, IPhotoFileHelper photoFileHelper) : ControllerBase
    {
        private const int LargestUpload = 10 * 1024 * 1024;

        /// <summary>
        /// Open to anyone with the key, which only its owner is given: an image on a page can't sign in again when its session
        /// runs out. A photo never changes, so devices can keep it for good
        /// </summary>
        [HttpGet("{key:guid}")]
        [AllowAnonymous]
        [ResponseCache(Duration = 31_536_000, Location = ResponseCacheLocation.Client)]
        public ActionResult GetPhoto([FromRoute] Guid key, [FromQuery] PhotoSize size = PhotoSize.Large)
        {
            var photo = photoFileHelper.Open(key, size);

            if (photo == null)
            {
                Response.Headers.CacheControl = "no-store";
                return NotFound();
            }

            return File(photo, "image/jpeg");
        }

        [HttpPut]
        [RequestSizeLimit(LargestUpload)]
        public async Task<ActionResult<PhotoDto>> SavePhoto([FromForm] SavePhotoRequest request, IFormFile file)
        {
            await using var stream = file.OpenReadStream();
            var result = await photoService.SavePhoto(request, stream);
            return result.ToActionResult();
        }

        [HttpPost]
        [RequestSizeLimit(LargestUpload)]
        [EnableRateLimiting(RateLimitPolicies.SuggestBirds)]
        public async Task<ActionResult<SuggestBirdsDto>> SuggestBirds([FromForm] SuggestBirdsRequest request, IFormFile file)
        {
            await using var stream = file.OpenReadStream();
            var result = await birdSuggestionService.SuggestBirds(request, stream);
            return result.ToActionResult();
        }

        [HttpDelete("{photoId}")]
        public async Task<ActionResult> DeletePhoto([FromRoute] Guid photoId)
        {
            await photoService.DeletePhoto(photoId);
            return Ok();
        }
    }
}
