using System.ComponentModel.DataAnnotations;

namespace Fledge.Domain.DTOs.Photos.Requests
{
    public class SuggestBirdsRequest
    {
        /// <summary>Left out when they aren't at one, so it could be any bird</summary>
        public int? ReserveId { get; set; }

        /// <summary>1 to 12, in the photo's own time zone</summary>
        [Required]
        [Range(1, 12)]
        public required int Month { get; set; }
    }
}
