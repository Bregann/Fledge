namespace Fledge.Domain.DTOs.Sounds.Responses
{
    /// <summary>What a device needs to download the listening model and to read its answers</summary>
    public class SoundModelDto
    {
        /// <summary>The start of the file's SHA-256</summary>
        public required string Version { get; init; }

        /// <summary>In bytes</summary>
        public required long Size { get; init; }

        /// <summary>Where each bird's score is in the model's answer, by the bird's code</summary>
        public required Dictionary<string, int> Birds { get; init; }
    }
}
