using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations.Schema;

namespace Fledge.Domain.Database.Models
{
    /// <summary>A bird in a seasonal set</summary>
    [PrimaryKey(nameof(SeasonalSetId), nameof(SpeciesId))]
    public class SeasonalSetSpecies
    {
        [ForeignKey(nameof(SeasonalSet))]
        public int SeasonalSetId { get; set; }

        public virtual SeasonalSet SeasonalSet { get; set; } = null!;

        [ForeignKey(nameof(Species))]
        public int SpeciesId { get; set; }

        public virtual Species Species { get; set; } = null!;

        /// <summary>Where it comes in the set, from 0</summary>
        public int Position { get; set; }
    }
}
