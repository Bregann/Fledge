using Microsoft.EntityFrameworkCore;
using NetTopologySuite.Geometries;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Fledge.Domain.Database.Models
{
    /// <summary>A bird reserve. Its boundary and website come from OpenStreetMap (ODbL, credited in the app), and the rest was typed in</summary>
    [Index(nameof(OsmReference), IsUnique = true)]
    public class Reserve
    {
        [Key, DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        /// <summary>
        /// The reserve's way or relation in OpenStreetMap, e.g. "relation/123". Null when nobody has drawn it there: then its
        /// boundary is only a circle around about the right place
        /// </summary>
        [MaxLength(40)]
        public string? OsmReference { get; set; }

        [Required]
        [MaxLength(100)]
        public required string Name { get; set; }

        [Required]
        [MaxLength(60)]
        public required string County { get; set; }

        /// <summary>Who looks after it, e.g. "RSPB"</summary>
        [MaxLength(200)]
        public string? Operator { get; set; }

        [MaxLength(500)]
        public string? Website { get; set; }

        /// <summary>Where the pin goes: always inside the boundary, unlike a centre point</summary>
        [Required]
        [Column(TypeName = "geometry(Point, 4326)")]
        public required Point Location { get; set; }

        [Required]
        [Column(TypeName = "geometry(MultiPolygon, 4326)")]
        public required MultiPolygon Boundary { get; set; }

        [Required]
        public double AreaHectares { get; set; }

        /// <summary>When its boundary was last set</summary>
        [Required]
        public DateTime ImportedAt { get; set; }

        /// <summary>When its bird list was last made. Null until it has one</summary>
        public DateTime? BirdsImportedAt { get; set; }

        /// <summary>When someone last opened it with no bird list, so that only one job is started to make it</summary>
        public DateTime? BirdsRequestedAt { get; set; }

        /// <summary>Too few people report birds here, so its list also covers the countryside around it</summary>
        [Required]
        public bool BirdsIncludeSurroundings { get; set; }

        public virtual ICollection<ReserveSpecies> Species { get; set; } = null!;
    }
}
