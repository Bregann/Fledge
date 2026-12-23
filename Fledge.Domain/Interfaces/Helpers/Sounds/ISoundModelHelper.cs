using Fledge.Domain.DTOs.Sounds.Responses;
using Fledge.Domain.Results;

namespace Fledge.Domain.Interfaces.Helpers.Sounds
{
    public interface ISoundModelHelper
    {
        /// <summary>Fails when this server hasn't been given the model's file</summary>
        Result<SoundModelDto> GetSoundModel();

        /// <summary>Null when it isn't the version this server has</summary>
        Stream? Open(string version);
    }
}
