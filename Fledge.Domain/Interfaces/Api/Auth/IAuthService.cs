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
        Task<Result<LoginUserResponse>> RefreshToken(string userRefreshToken);
        Task DeleteUserSession(string userRefreshToken);
        Task<Result<GetCurrentUserDto>> GetCurrentUser();
    }
}
