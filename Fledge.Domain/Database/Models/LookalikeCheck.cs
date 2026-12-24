using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Fledge.Domain.Database.Models
{
    /// <summary>One difference between two birds that are easily mixed up</summary>
    public class LookalikeCheck
    {
        [Key, DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Required]
        [ForeignKey(nameof(Lookalike))]
        public int LookalikeId { get; set; }

        public virtual Lookalike Lookalike { get; set; } = null!;

        /// <summary>The most useful has the lowest</summary>
        [Required]
        public int Position { get; set; }

        /// <summary>e.g. "The face"</summary>
        [Required]
        [MaxLength(60)]
        public required string What { get; set; }

        [Required]
        [MaxLength(200)]
        public required string First { get; set; }

        [Required]
        [MaxLength(200)]
        public required string Second { get; set; }
    }
}
