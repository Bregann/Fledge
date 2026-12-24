using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Fledge.Domain.Database.Models
{
    /// <summary>One of a session's refresh tokens. Each use of one makes the next</summary>
    [Index(nameof(TokenHash), IsUnique = true)]
    [Index(nameof(SessionId))]
    public class UserRefreshToken
    {
        [Key, DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        /// <summary>From RefreshTokenHelper, never the token itself</summary>
        [Required]
        public required string TokenHash { get; set; }

        /// <summary>Shared by every token that came from the same sign-in</summary>
        [Required]
        public Guid SessionId { get; set; }

        [Required]
        [ForeignKey(nameof(User))]
        public int UserId { get; set; }

        [DeleteBehavior(DeleteBehavior.Cascade)]
        public virtual User User { get; set; } = null!;

        [Required]
        public DateTime ExpiresAt { get; set; }

        [Required]
        public bool IsRevoked { get; set; } = false;
    }
}
