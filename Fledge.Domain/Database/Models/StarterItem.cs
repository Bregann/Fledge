using Fledge.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;

namespace Fledge.Domain.Database.Models
{
    /// <summary>
    /// A line of a starter list that has been copied into the database. Each is only ever copied once, so what's changed or
    /// removed here afterwards stays that way, and a new version can still bring new lines
    /// </summary>
    [PrimaryKey(nameof(List), nameof(Key))]
    public class StarterItem
    {
        public required StarterList List { get; set; }

        /// <summary>What tells the line from the others in its list, e.g. a bird's code</summary>
        [MaxLength(150)]
        public required string Key { get; set; }
    }
}
