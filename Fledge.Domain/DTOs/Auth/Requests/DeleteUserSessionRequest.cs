namespace Fledge.Domain.DTOs.Auth.Requests
{
    public class DeleteUserSessionRequest
    {
        /// <summary>Sent by Android; the web's refresh token comes from its cookie</summary>
        public string? RefreshToken { get; set; }
    }
}
