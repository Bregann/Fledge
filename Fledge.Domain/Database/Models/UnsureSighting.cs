using Fledge.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Fledge.Domain.Database.Models
{
    /// <summary>A bird someone couldn't put a name to, with what they noticed, so they can settle it later</summary>
    public class UnsureSighting
    {
        /// <summary>Made on the device, as its trip's is</summary>
        [Key, DatabaseGenerated(DatabaseGeneratedOption.None)]
        public Guid Id { get; set; }

        [Required]
        [ForeignKey(nameof(Trip))]
        public Guid TripId { get; set; }

        [DeleteBehavior(DeleteBehavior.Cascade)]
        public virtual Trip Trip { get; set; } = null!;

        [Required]
        public DateTime FoundAt { get; set; }

        public BirdSize? Size { get; set; }
        public BirdPlace? Place { get; set; }
        public BirdAction? Action { get; set; }
        public List<BirdColour> Colours { get; set; } = [];

        /// <summary>The codes of the birds it's between, or empty when it's anything that fits</summary>
        public List<string> Candidates { get; set; } = [];
    }
}
