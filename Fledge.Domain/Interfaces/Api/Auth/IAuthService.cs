using Fledge.Domain.DTOs.Auth.Requests;
using Fledge.Domain.DTOs.Auth.Responses;
using Fledge.Domain.Results;

namespace Fledge.Domain.Interfaces.Api.Auth
{
    public interface IAuthService
    {
        /// <summary>Creates an account and signs it in</summary>
        Task<Result<LoginUserResponse>> RegisterUser(RegisterUserRequest request);
        Task<Result<LoginUserResponse>> LoginUser(LoginUserRequest request);

        /// <summary>New tokens for a session. The one it's given keeps working until its replacement is used</summary>
        Task<Result<LoginUserResponse>> RefreshToken(string userRefreshToken);

        /// <summary>Ends the session a token belongs to, with every other token it has</summary>
        Task DeleteUserSession(string userRefreshToken);

        /// <summary>Deletes the refresh tokens that no longer work</summary>
        Task DeleteOldRefreshTokens();

        Task<Result<GetCurrentUserDto>> GetCurrentUser();
    }
}
