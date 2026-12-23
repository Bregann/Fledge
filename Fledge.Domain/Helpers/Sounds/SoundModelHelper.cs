using Fledge.Domain.DTOs.Sounds.Responses;
using Fledge.Domain.Interfaces.Helpers.Sounds;
using Fledge.Domain.Results;
using System.Text.Json;

namespace Fledge.Domain.Helpers.Sounds
{
    /// <summary>
    /// The model that knows birds by sound. It runs on people's devices; the server only hands it out. Its file is too big for the
    /// repo, so Dockerfile.api downloads it
    /// </summary>
    public class SoundModelHelper(string path) : ISoundModelHelper
    {
        private const string ResourceName = "Fledge.Domain.Data.soundModel.json";

        private readonly Lazy<SoundModelDto> _model = new(ReadModel);

        public Result<SoundModelDto> GetSoundModel()
        {
            return HasFile()
                ? Result<SoundModelDto>.Ok(_model.Value)
                : Result<SoundModelDto>.NotFoundFail("This server hasn't been set up for listening yet");
        }

        public Stream? Open(string version)
        {
            return version == _model.Value.Version && HasFile() ? File.OpenRead(path) : null;
        }

        /// <summary>Checks the size too, because a half-finished download would be sent to everyone</summary>
        private bool HasFile()
        {
            var file = new FileInfo(path);
            return file.Exists && file.Length == _model.Value.Size;
        }

        private static SoundModelDto ReadModel()
        {
            using var stream = typeof(SoundModelHelper).Assembly.GetManifestResourceStream(ResourceName)
                ?? throw new InvalidOperationException($"{ResourceName} isn't embedded in the assembly");

            return JsonSerializer.Deserialize<SoundModelDto>(stream, JsonSerializerOptions.Web)!;
        }
    }
}
