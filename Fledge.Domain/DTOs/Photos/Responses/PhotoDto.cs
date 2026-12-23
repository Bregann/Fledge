namespace Fledge.Domain.DTOs.Photos.Responses
{
    public class PhotoDto
    {
        public required Guid Id { get; set; }
        public required Guid TripId { get; set; }

        /// <summary>The bird's code, e.g. "grey-heron"</summary>
        public required string Code { get; set; }

        /// <summary>Goes in its address. Anyone who has it can see the photo</summary>
        public required Guid Key { get; set; }

        public required DateTime AddedAt { get; set; }
    }
}
