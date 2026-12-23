using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Fledge.Domain.Database.Models
{
    /// <summary>One visit to a reserve</summary>
    public class Trip
    {
        /// <summary>Made on the device, so a trip can start with no signal and be sent twice without being saved twice</summary>
        [Key, DatabaseGenerated(DatabaseGeneratedOption.None)]
        public Guid Id { get; set; }

        [Required]
        [ForeignKey(nameof(User))]
        public int UserId { get; set; }

        [DeleteBehavior(DeleteBehavior.Cascade)]
        public virtual User User { get; set; } = null!;

        [Required]
        [ForeignKey(nameof(Reserve))]
        public int ReserveId { get; set; }

        [DeleteBehavior(DeleteBehavior.Restrict)]
        public virtual Reserve Reserve { get; set; } = null!;

        [Required]
        public DateTime StartedAt { get; set; }

        /// <summary>Null while it's under way</summary>
        public DateTime? EndedAt { get; set; }

        [Required]
        [MaxLength(2000)]
        public required string Notes { get; set; }

        /// <summary>When it was last changed, by the clock of the device that changed it. The latest change is the one kept</summary>
        [Required]
        [ConcurrencyCheck]
        public DateTime ChangedAt { get; set; }

        public virtual ICollection<Sighting> Sightings { get; set; } = [];
        public virtual ICollection<UnsureSighting> UnsureSightings { get; set; } = [];
    }
}
