using Fledge.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Fledge.Domain.Database.Models
{
    /// <summary>A bird the app knows</summary>
    [Index(nameof(Code), IsUnique = true)]
    public class Species
    {
        [Key, DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        /// <summary>Its name in links and the app's photo files, e.g. "grey-heron"</summary>
        [Required]
        [MaxLength(60)]
        public required string Code { get; set; }

        /// <summary>The British name, e.g. "Grey heron"</summary>
        [Required]
        [MaxLength(60)]
        public required string Name { get; set; }

        [Required]
        [MaxLength(80)]
        public required string ScientificName { get; set; }

        /// <summary>Its key in GBIF's own taxonomy, e.g. "2475532"</summary>
        [Required]
        [MaxLength(20)]
        public required string GbifKey { get; set; }

        /// <summary>Set when GBIF files some of its records here under nothing more exact than its genus. No other bird in it is seen here</summary>
        [MaxLength(20)]
        public string? GbifGenusKey { get; set; }

        /// <summary>The one thing to look or listen for</summary>
        [Required]
        [MaxLength(60)]
        public required string Tip { get; set; }

        [Required]
        [MaxLength(400)]
        public required string Description { get; set; }

        /// <summary>What it sounds like, for checking a bird by ear</summary>
        [Required]
        [MaxLength(80)]
        public required string Sound { get; set; }

        /// <summary>Its nests need keeping quiet, so the lists leave it out from March to August</summary>
        [Required]
        public bool IsSensitive { get; set; }

        // What someone might have noticed about it
        public List<BirdSize> Sizes { get; set; } = [];
        public List<BirdColour> Colours { get; set; } = [];
        public List<BirdPlace> Places { get; set; } = [];
        public List<BirdAction> Actions { get; set; } = [];
    }
}
