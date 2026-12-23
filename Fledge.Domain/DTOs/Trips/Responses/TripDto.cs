namespace Fledge.Domain.DTOs.Trips.Responses
{
    public class TripDto
    {
        public required Guid Id { get; set; }
        public required int ReserveId { get; set; }
        public required DateTime StartedAt { get; set; }

        /// <summary>Null while it's under way</summary>
        public required DateTime? EndedAt { get; set; }

        public required string Notes { get; set; }
        public required DateTime ChangedAt { get; set; }
        public required List<TripSightingDto> Sightings { get; set; }

        /// <summary>Birds they couldn't put a name to</summary>
        public required List<UnsureSightingDto> Unsure { get; set; }
    }
}
