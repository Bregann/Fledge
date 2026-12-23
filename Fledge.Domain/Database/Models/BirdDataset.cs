using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Fledge.Domain.Database.Models
{
    /// <summary>A set of records on GBIF that the bird lists were made from. Their licences ask for a credit</summary>
    public class BirdDataset
    {
        /// <summary>Its key on GBIF</summary>
        [Key, DatabaseGenerated(DatabaseGeneratedOption.None)]
        public Guid Key { get; set; }

        [Required]
        [MaxLength(500)]
        public required string Title { get; set; }
    }
}
