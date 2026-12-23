using Fledge.Domain.Enums;

namespace Fledge.Domain.DTOs.Trips.Responses
{
    public class TripSightingDto
    {
        public required string Code { get; set; }
        public required int Count { get; set; }
        public required SightingMethod Method { get; set; }
        public required DateTime FoundAt { get; set; }
    }
}
