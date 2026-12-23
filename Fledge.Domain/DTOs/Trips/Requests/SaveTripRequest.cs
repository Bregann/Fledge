using System.ComponentModel.DataAnnotations;

namespace Fledge.Domain.DTOs.Trips.Requests
{
    /// <summary>A whole trip as it is on the device, new or changed</summary>
    public class SaveTripRequest
    {
        public required Guid Id { get; set; }
        public required int ReserveId { get; set; }
        public required DateTime StartedAt { get; set; }

        /// <summary>Null while it's under way</summary>
        public required DateTime? EndedAt { get; set; }

        [MaxLength(2000, ErrorMessage = "Keep your notes under 2,000 characters")]
        public required string Notes { get; set; }

        public required DateTime ChangedAt { get; set; }

        [MaxLength(1000)]
        public required List<SaveTripSightingRequest> Sightings { get; set; }

        /// <summary>Birds they couldn't put a name to</summary>
        [MaxLength(100)]
        public List<SaveUnsureSightingRequest> Unsure { get; set; } = [];
    }
}
