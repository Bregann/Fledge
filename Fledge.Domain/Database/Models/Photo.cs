using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Fledge.Domain.Database.Models
{
    /// <summary>Someone's own photo of a bird they found. The files are in the photo folder (see PhotoFileHelper)</summary>
    [Index(nameof(Key), IsUnique = true)]
    public class Photo
    {
        /// <summary>Made on the device, so a photo can be sent twice without being saved twice</summary>
        [Key, DatabaseGenerated(DatabaseGeneratedOption.None)]
        public Guid Id { get; set; }

        [Required]
        [ForeignKey(nameof(Sighting))]
        public int SightingId { get; set; }

        [DeleteBehavior(DeleteBehavior.Cascade)]
        public virtual Sighting Sighting { get; set; } = null!;

        /// <summary>Names its files and is the secret in its address, so it's random and made here</summary>
        [Required]
        public Guid Key { get; set; }

        [Required]
        public DateTime AddedAt { get; set; }
    }
}
