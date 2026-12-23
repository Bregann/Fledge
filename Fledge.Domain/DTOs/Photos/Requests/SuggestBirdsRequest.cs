using System.ComponentModel.DataAnnotations;

namespace Fledge.Domain.DTOs.Photos.Requests
{
    public class SuggestBirdsRequest
    {
        [Required]
        public required int ReserveId { get; set; }

        /// <summary>1 to 12, in the photo's own time zone</summary>
        [Required]
        [Range(1, 12)]
        public required int Month { get; set; }
    }
}
