using Fledge.Core.Extensions;
using Fledge.Domain.DTOs.Sounds.Responses;
using Fledge.Domain.Interfaces.Helpers.Sounds;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Fledge.Core.Controllers
{
    [Route("api/[controller]/[action]")]
    [ApiController]
    [Authorize]
    public class SoundsController(ISoundModelHelper soundModelHelper) : ControllerBase
    {
        [HttpGet]
        public ActionResult<SoundModelDto> GetSoundModel()
        {
            return soundModelHelper.GetSoundModel().ToActionResult();
        }

        /// <summary>
        /// Open to anyone, because a device downloads it outside the app's own requests and it isn't private: its makers give it
        /// away. The app keeps its own copy, so caches needn't
        /// </summary>
        [HttpGet("{version}")]
        [AllowAnonymous]
        [ResponseCache(NoStore = true)]
        public ActionResult DownloadSoundModel([FromRoute] string version)
        {
            var model = soundModelHelper.Open(version);
            return model == null ? NotFound() : File(model, "application/octet-stream", enableRangeProcessing: true);
        }
    }
}
