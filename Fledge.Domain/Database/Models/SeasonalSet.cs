using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Fledge.Domain.Database.Models
{
    /// <summary>Birds to find at one time of year, at any reserve</summary>
    [Index(nameof(Code), IsUnique = true)]
    public class SeasonalSet
    {
        [Key, DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        /// <summary>Its name in links, e.g. "winter-wildfowl"</summary>
        [Required]
        [MaxLength(60)]
        public required string Code { get; set; }

        [Required]
        [MaxLength(60)]
        public required string Name { get; set; }

        /// <summary>What they have in common, and where to look</summary>
        [Required]
        [MaxLength(300)]
        public required string Hint { get; set; }

        /// <summary>The months a bird has to be found in to count, first to last, from 1 for January</summary>
        public List<int> Months { get; set; } = [];

        public virtual ICollection<SeasonalSetSpecies> Species { get; set; } = [];
    }
}
