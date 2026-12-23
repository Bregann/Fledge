using Fledge.Domain.Enums;

namespace Fledge.Domain.DTOs.Trips.Requests
{
    public class SaveTripSightingRequest
    {
        /// <summary>The bird's code, e.g. "grey-heron"</summary>
        public required string Code { get; set; }

        public required int Count { get; set; }
        public required SightingMethod Method { get; set; }
        public required DateTime FoundAt { get; set; }
    }
}
