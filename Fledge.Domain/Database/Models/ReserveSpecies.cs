using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Fledge.Domain.Database.Models
{
    /// <summary>A bird on a reserve's list</summary>
    [Index(nameof(ReserveId), nameof(SpeciesId), IsUnique = true)]
    public class ReserveSpecies
    {
        [Key, DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Required]
        [ForeignKey(nameof(Reserve))]
        public int ReserveId { get; set; }

        public virtual Reserve Reserve { get; set; } = null!;

        [Required]
        [ForeignKey(nameof(Species))]
        public int SpeciesId { get; set; }

        public virtual Species Species { get; set; } = null!;

        /// <summary>One of the birds that count towards completing the reserve's collection</summary>
        [Required]
        public bool IsRegular { get; set; }

        /// <summary>
        /// How often it's reported there each month, January first, as a percentage of the month's most reported bird.
        /// That bird is on nearly every visit's list, so this is close to the share of visits that find it
        /// </summary>
        [Required]
        public required int[] MonthlyFrequency { get; set; }
    }
}
