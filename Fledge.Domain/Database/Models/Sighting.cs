using Fledge.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Fledge.Domain.Database.Models
{
    /// <summary>A bird found on a trip, once however many there were</summary>
    [Index(nameof(TripId), nameof(SpeciesId), IsUnique = true)]
    public class Sighting
    {
        [Key, DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Required]
        [ForeignKey(nameof(Trip))]
        public Guid TripId { get; set; }

        [DeleteBehavior(DeleteBehavior.Cascade)]
        public virtual Trip Trip { get; set; } = null!;

        [Required]
        [ForeignKey(nameof(Species))]
        public int SpeciesId { get; set; }

        [DeleteBehavior(DeleteBehavior.Restrict)]
        public virtual Species Species { get; set; } = null!;

        [Required]
        public int Count { get; set; }

        [Required]
        public SightingMethod Method { get; set; }

        /// <summary>When the first one was ticked</summary>
        [Required]
        public DateTime FoundAt { get; set; }

        public virtual ICollection<Photo> Photos { get; set; } = [];
    }
}
