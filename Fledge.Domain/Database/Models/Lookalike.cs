using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Fledge.Domain.Database.Models
{
    /// <summary>Two birds that are easily mixed up</summary>
    [Index(nameof(FirstId), nameof(SecondId), IsUnique = true)]
    public class Lookalike
    {
        [Key, DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Required]
        [ForeignKey(nameof(First))]
        public int FirstId { get; set; }

        public virtual Species First { get; set; } = null!;

        [Required]
        [ForeignKey(nameof(Second))]
        public int SecondId { get; set; }

        public virtual Species Second { get; set; } = null!;

        [MaxLength(300)]
        public string? Note { get; set; }

        public virtual ICollection<LookalikeCheck> Checks { get; set; } = [];
    }
}
