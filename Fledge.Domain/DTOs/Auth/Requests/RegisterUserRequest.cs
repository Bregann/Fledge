using System.ComponentModel.DataAnnotations;

namespace Fledge.Domain.DTOs.Auth.Requests
{
    public class RegisterUserRequest
    {
        // The lengths here only bound the request; AuthService checks the real rules, with a message for each
        [MaxLength(200)]
        public required string Username { get; set; }

        [MaxLength(400)]
        public required string Email { get; set; }

        [MaxLength(200)]
        public required string Password { get; set; }

        /// <summary>Android gets the tokens in the body; the web gets HttpOnly cookies</summary>
        public bool IsMobile { get; set; }
    }
}
