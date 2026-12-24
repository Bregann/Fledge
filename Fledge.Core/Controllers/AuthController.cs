using Fledge.Core.Extensions;
using Fledge.Domain.DTOs.Auth.Requests;
using Fledge.Domain.DTOs.Auth.Responses;
using Fledge.Domain.Interfaces.Api.Auth;
using Fledge.Domain.Results;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace Fledge.Core.Controllers
{
    [Route("api/[controller]/[action]")]
    [ApiController]
    [Authorize]
    public class AuthController(IAuthService authService, IAccountService accountService) : ControllerBase
    {
        public const string AccessTokenCookie = "accessToken";
        public const string RefreshTokenCookie = "refreshToken";

        [HttpPost]
        [AllowAnonymous]
        [EnableRateLimiting(RateLimitPolicies.Login)]
        public async Task<ActionResult<LoginUserResponse>> RegisterUser([FromBody] RegisterUserRequest request)
        {
            var result = await authService.RegisterUser(request);
            return ToSignedInResponse(result, request.IsMobile);
        }

        [HttpPost]
        [AllowAnonymous]
        [EnableRateLimiting(RateLimitPolicies.Login)]
        public async Task<ActionResult<LoginUserResponse>> LoginUser([FromBody] LoginUserRequest request)
        {
            var result = await authService.LoginUser(request);
            return ToSignedInResponse(result, request.IsMobile);
        }

        [HttpPost]
        [AllowAnonymous]
        public async Task<ActionResult> RefreshToken()
        {
            var refreshToken = Request.Cookies[RefreshTokenCookie];

            if (string.IsNullOrEmpty(refreshToken))
            {
                ClearAuthCookies();
                return Result.UnauthorizedFail("No refresh token provided").ToErrorResponse();
            }

            var result = await authService.RefreshToken(refreshToken);

            if (!result.Success)
            {
                ClearAuthCookies();
                return result.ToErrorResponse();
            }

            SetAuthCookies(result.Value.AccessToken, result.Value.RefreshToken);
            return Ok();
        }

        [HttpPost]
        [AllowAnonymous]
        public async Task<ActionResult<LoginUserResponse>> RefreshAppToken([FromBody] RefreshTokenRequest request)
        {
            var result = await authService.RefreshToken(request.RefreshToken);
            return result.ToActionResult();
        }

        [HttpPost]
        [AllowAnonymous]
        public async Task<ActionResult> DeleteUserSession([FromBody] DeleteUserSessionRequest request)
        {
            var refreshToken = request.RefreshToken ?? Request.Cookies[RefreshTokenCookie];

            if (!string.IsNullOrEmpty(refreshToken))
            {
                await authService.DeleteUserSession(refreshToken);
            }

            ClearAuthCookies();
            return Ok();
        }

        [HttpGet]
        public async Task<ActionResult<GetCurrentUserDto>> GetCurrentUser()
        {
            var result = await authService.GetCurrentUser();
            return result.ToActionResult();
        }

        [HttpDelete]
        public async Task<ActionResult> DeleteAccount()
        {
            await accountService.DeleteAccount();
            ClearAuthCookies();
            return Ok();
        }

        // Android keeps the tokens in secure storage; the web never sees them
        private ActionResult ToSignedInResponse(Result<LoginUserResponse> result, bool isMobile)
        {
            if (!result.Success)
            {
                return result.ToErrorResponse();
            }

            if (isMobile)
            {
                return Ok(result.Value);
            }

            SetAuthCookies(result.Value.AccessToken, result.Value.RefreshToken);
            return Ok();
        }

        // Both HttpOnly: the web app never reads them. Lax stops other sites sending them (CSRF). The web app and the
        // API are different origins on the same site (two subdomains of one domain), so Lax cookies still go with its
        // requests and nothing needs SameSite=None
        private void SetAuthCookies(string accessToken, string refreshToken)
        {
            Response.Cookies.Append(AccessTokenCookie, accessToken, new CookieOptions
            {
                HttpOnly = true,
                Secure = true,
                SameSite = SameSiteMode.Lax,
                Expires = DateTimeOffset.UtcNow.AddHours(1)
            });

            Response.Cookies.Append(RefreshTokenCookie, refreshToken, new CookieOptions
            {
                HttpOnly = true,
                Secure = true,
                SameSite = SameSiteMode.Lax,
                Path = "/api/Auth",
                Expires = DateTimeOffset.UtcNow.AddDays(30)
            });
        }

        private void ClearAuthCookies()
        {
            Response.Cookies.Delete(AccessTokenCookie);
            Response.Cookies.Delete(RefreshTokenCookie, new CookieOptions { Path = "/api/Auth" });
        }
    }
}
