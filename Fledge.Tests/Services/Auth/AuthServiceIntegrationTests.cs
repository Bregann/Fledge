using Fledge.Domain.DTOs.Auth.Requests;
using Fledge.Domain.Interfaces.Helpers.Auth;
using Fledge.Domain.Results;
using Fledge.Domain.Services.Auth;
using Fledge.Tests.Infrastructure;
using Microsoft.EntityFrameworkCore;
using Moq;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using MockFactory = Fledge.Tests.Infrastructure.MockFactory;

namespace Fledge.Tests.Services.Auth
{
    [TestFixture]
    public class AuthServiceIntegrationTests : DatabaseIntegrationTestBase
    {
        private Mock<IUserContextHelper> _userContextHelper = null!;
        private AuthService _authService = null!;

        protected override Task CustomSetUp()
        {
            // The JWT settings are bootstrap env vars, as in production
            Environment.SetEnvironmentVariable("JwtKey", "test-jwt-key-that-is-long-enough-for-hmac-sha256");
            Environment.SetEnvironmentVariable("JwtValidIssuer", "https://fledge.test");
            Environment.SetEnvironmentVariable("JwtValidAudience", "fledge");

            _userContextHelper = MockFactory.CreateUserContextHelper();
            _authService = new AuthService(DbContext, _userContextHelper.Object);
            return Task.CompletedTask;
        }

        private static RegisterUserRequest CreateRegisterRequest(string username = "wren", string email = "wren@example.com", string password = "correct-horse")
        {
            return new RegisterUserRequest { Username = username, Email = email, Password = password };
        }

        [Test]
        public async Task RegisterUser_WhenFirstUser_ShouldCreateAdminAndSignIn()
        {
            // Act
            var result = await _authService.RegisterUser(CreateRegisterRequest(" Wren ", " Wren@Example.com "));

            // Assert
            Assert.That(result.Success, Is.True);
            Assert.That(result.Value.RefreshToken, Is.Not.Empty);

            var user = await DbContext.Users.SingleAsync();
            Assert.That(user.Username, Is.EqualTo("wren"));
            Assert.That(user.Email, Is.EqualTo("wren@example.com"));
            Assert.That(user.IsAdmin, Is.True);
            Assert.That(user.PasswordHash, Does.Not.Contain("correct-horse"));

            var claims = new JwtSecurityTokenHandler().ReadJwtToken(result.Value.AccessToken).Claims;
            Assert.That(claims.Single(x => x.Type == ClaimTypes.NameIdentifier).Value, Is.EqualTo(user.Id.ToString()));
            Assert.That((await DbContext.UserRefreshTokens.SingleAsync()).Token, Is.EqualTo(result.Value.RefreshToken));
        }

        [Test]
        public async Task RegisterUser_WhenNotFirstUser_ShouldNotBeAdmin()
        {
            // Arrange
            await TestDatabaseSeedHelper.SeedTestUser(DbContext, "first", isAdmin: true);

            // Act
            var result = await _authService.RegisterUser(CreateRegisterRequest());

            // Assert
            Assert.That(result.Success, Is.True);
            Assert.That((await DbContext.Users.SingleAsync(x => x.Username == "wren")).IsAdmin, Is.False);
        }

        [TestCase("ab")]
        [TestCase("two words")]
        [TestCase("wren!")]
        [TestCase("a-name-that-is-longer-than-thirty")]
        public async Task RegisterUser_WithInvalidUsername_ShouldFail(string username)
        {
            // Act
            var result = await _authService.RegisterUser(CreateRegisterRequest(username: username));

            // Assert
            Assert.That(result.ErrorType, Is.EqualTo(ResultErrorType.BadRequest));
            Assert.That(await DbContext.Users.AnyAsync(), Is.False);
        }

        [TestCase("")]
        [TestCase("wren")]
        [TestCase("Wren <wren@example.com>")]
        public async Task RegisterUser_WithInvalidEmail_ShouldFail(string email)
        {
            // Act
            var result = await _authService.RegisterUser(CreateRegisterRequest(email: email));

            // Assert
            Assert.That(result.ErrorType, Is.EqualTo(ResultErrorType.BadRequest));
            Assert.That(await DbContext.Users.AnyAsync(), Is.False);
        }

        [Test]
        public async Task RegisterUser_WithShortPassword_ShouldFail()
        {
            // Act
            var result = await _authService.RegisterUser(CreateRegisterRequest(password: "seven77"));

            // Assert
            Assert.That(result.ErrorType, Is.EqualTo(ResultErrorType.BadRequest));
            Assert.That(await DbContext.Users.AnyAsync(), Is.False);
        }

        [TestCase("TestUser", "someone@example.com", "That username is taken")]
        [TestCase("someone", "TestUser@example.com", "There's already an account with that email")]
        public async Task RegisterUser_WhenUsernameOrEmailTaken_ShouldConflict(string username, string email, string expectedError)
        {
            // Arrange
            await TestDatabaseSeedHelper.SeedTestUser(DbContext);

            // Act
            var result = await _authService.RegisterUser(CreateRegisterRequest(username, email));

            // Assert
            Assert.That(result.ErrorType, Is.EqualTo(ResultErrorType.Conflict));
            Assert.That(result.Error, Is.EqualTo(expectedError));
            Assert.That(await DbContext.Users.CountAsync(), Is.EqualTo(1));
        }

        [Test]
        public async Task LoginUser_WithValidCredentials_ShouldReturnTokensAndUpdateLastLogin()
        {
            // Arrange
            var user = await TestDatabaseSeedHelper.SeedTestUser(DbContext);
            var previousLogin = user.LastLoginAt;

            // Act
            var result = await _authService.LoginUser(new LoginUserRequest { Username = " TestUser ", Password = TestDatabaseSeedHelper.TestPassword });

            // Assert
            Assert.That(result.Success, Is.True);
            Assert.That(result.Value.AccessToken, Is.Not.Empty);
            Assert.That((await DbContext.UserRefreshTokens.SingleAsync()).Token, Is.EqualTo(result.Value.RefreshToken));
            Assert.That((await DbContext.Users.AsNoTracking().SingleAsync()).LastLoginAt, Is.GreaterThan(previousLogin));
        }

        [TestCase("testuser", "wrong-password")]
        [TestCase("nobody", TestDatabaseSeedHelper.TestPassword)]
        public async Task LoginUser_WithWrongCredentials_ShouldFailWithTheSameMessage(string username, string password)
        {
            // Arrange
            await TestDatabaseSeedHelper.SeedTestUser(DbContext);

            // Act
            var result = await _authService.LoginUser(new LoginUserRequest { Username = username, Password = password });

            // Assert
            Assert.That(result.ErrorType, Is.EqualTo(ResultErrorType.Unauthorized));
            Assert.That(result.Error, Is.EqualTo("Wrong username or password"));
            Assert.That(await DbContext.UserRefreshTokens.AnyAsync(), Is.False);
        }

        [Test]
        public async Task RefreshToken_WithValidToken_ShouldRotateIt()
        {
            // Arrange
            var user = await TestDatabaseSeedHelper.SeedTestUser(DbContext);
            await TestDatabaseSeedHelper.SeedRefreshToken(DbContext, user.Id, "old-token", DateTime.UtcNow.AddDays(1));

            // Act
            var result = await _authService.RefreshToken("old-token");

            // Assert
            Assert.That(result.Success, Is.True);
            Assert.That(result.Value.RefreshToken, Is.Not.EqualTo("old-token"));

            var tokens = await DbContext.UserRefreshTokens.AsNoTracking().ToDictionaryAsync(x => x.Token, x => x.IsRevoked);
            Assert.That(tokens["old-token"], Is.True);
            Assert.That(tokens[result.Value.RefreshToken], Is.False);
        }

        [Test]
        public async Task RefreshToken_WhenTokenUnknown_ShouldFail()
        {
            // Act
            var result = await _authService.RefreshToken("missing");

            // Assert
            Assert.That(result.ErrorType, Is.EqualTo(ResultErrorType.Unauthorized));
        }

        [TestCase(-1, false)]
        [TestCase(1, true)]
        public async Task RefreshToken_WhenExpiredOrRevoked_ShouldFail(int daysUntilExpiry, bool isRevoked)
        {
            // Arrange
            var user = await TestDatabaseSeedHelper.SeedTestUser(DbContext);
            await TestDatabaseSeedHelper.SeedRefreshToken(DbContext, user.Id, "old-token", DateTime.UtcNow.AddDays(daysUntilExpiry), isRevoked);

            // Act
            var result = await _authService.RefreshToken("old-token");

            // Assert
            Assert.That(result.ErrorType, Is.EqualTo(ResultErrorType.Unauthorized));
            Assert.That(await DbContext.UserRefreshTokens.CountAsync(), Is.EqualTo(1));
        }

        [Test]
        public async Task DeleteUserSession_ShouldRevokeOnlyThatToken()
        {
            // Arrange
            var user = await TestDatabaseSeedHelper.SeedTestUser(DbContext);
            await TestDatabaseSeedHelper.SeedRefreshToken(DbContext, user.Id, "phone", DateTime.UtcNow.AddDays(1));
            await TestDatabaseSeedHelper.SeedRefreshToken(DbContext, user.Id, "web", DateTime.UtcNow.AddDays(1));

            // Act
            await _authService.DeleteUserSession("phone");

            // Assert
            var tokens = await DbContext.UserRefreshTokens.AsNoTracking().ToDictionaryAsync(x => x.Token, x => x.IsRevoked);
            Assert.That(tokens["phone"], Is.True);
            Assert.That(tokens["web"], Is.False);
        }

        [Test]
        public async Task DeleteUserSession_WhenTokenUnknown_ShouldNotThrow()
        {
            await Assert.DoesNotThrowAsync(() => _authService.DeleteUserSession("missing"));
        }

        [Test]
        public async Task GetCurrentUser_WhenSignedIn_ShouldReturnTheUser()
        {
            // Arrange
            var user = await TestDatabaseSeedHelper.SeedTestUser(DbContext, "wren", isAdmin: true);
            _userContextHelper.Setup(x => x.GetUserId()).Returns(user.Id);

            // Act
            var result = await _authService.GetCurrentUser();

            // Assert
            Assert.That(result.Value.Username, Is.EqualTo("wren"));
            Assert.That(result.Value.IsAdmin, Is.True);
        }

        [Test]
        public async Task GetCurrentUser_WhenUserDeleted_ShouldFail()
        {
            // Act
            var result = await _authService.GetCurrentUser();

            // Assert
            Assert.That(result.ErrorType, Is.EqualTo(ResultErrorType.Unauthorized));
        }
    }
}
