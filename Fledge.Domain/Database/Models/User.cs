using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Fledge.Domain.Database.Models
{
    [Index(nameof(Username), IsUnique = true)]
    [Index(nameof(Email), IsUnique = true)]
    public class User
    {
        [Key, DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        /// <summary>What they sign in with, stored lowercased and trimmed</summary>
        [Required]
        [MaxLength(30)]
        public required string Username { get; set; }

        /// <summary>Stored lowercased and trimmed</summary>
        [Required]
        [MaxLength(254)]
        public required string Email { get; set; }

        /// <summary>From ASP.NET Identity's PasswordHasher, never the password itself</summary>
        [Required]
        public required string PasswordHash { get; set; }

        /// <summary>The first account created looks after the server</summary>
        [Required]
        public bool IsAdmin { get; set; }

        [Required]
        public DateTime CreatedAt { get; set; }

        [Required]
        public DateTime LastLoginAt { get; set; }
    }
}
