namespace Fledge.Domain.DTOs.Photos.Requests
{
    public class SavePhotoRequest
    {
        public required Guid Id { get; set; }
        public required Guid TripId { get; set; }

        /// <summary>The bird's code. It has to be on the trip already</summary>
        public required string Code { get; set; }

        public required DateTime AddedAt { get; set; }
    }
}
