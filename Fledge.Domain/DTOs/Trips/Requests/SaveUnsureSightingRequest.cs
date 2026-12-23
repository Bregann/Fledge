using Fledge.Domain.Enums;
using System.ComponentModel.DataAnnotations;

namespace Fledge.Domain.DTOs.Trips.Requests
{
    public class SaveUnsureSightingRequest
    {
        public required Guid Id { get; set; }
        public required DateTime FoundAt { get; set; }
        public required BirdSize? Size { get; set; }
        public required BirdPlace? Place { get; set; }
        public required BirdAction? Action { get; set; }

        [MaxLength(8)]
        public required List<BirdColour> Colours { get; set; }

        /// <summary>The codes of the birds it's between, or empty when it's anything that fits</summary>
        [MaxLength(10)]
        public required List<string> Candidates { get; set; }
    }
}
