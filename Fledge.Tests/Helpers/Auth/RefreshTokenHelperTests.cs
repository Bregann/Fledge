using Fledge.Domain.Helpers.Auth;

namespace Fledge.Tests.Helpers.Auth
{
    [TestFixture]
    public class RefreshTokenHelperTests
    {
        private readonly RefreshTokenHelper _refreshTokenHelper = new();

        [Test]
        public void CreateToken_CalledTwice_ShouldDiffer()
        {
            // Act
            var first = _refreshTokenHelper.CreateToken();
            var second = _refreshTokenHelper.CreateToken();

            // Assert
            Assert.That(first, Is.Not.EqualTo(second));
        }

        [Test]
        public void Hash_SameToken_ShouldMatchWithoutContainingIt()
        {
            // Act
            var hash = _refreshTokenHelper.Hash("a-token");

            // Assert
            Assert.That(hash, Is.EqualTo(_refreshTokenHelper.Hash("a-token")));
            Assert.That(hash, Is.Not.EqualTo(_refreshTokenHelper.Hash("another-token")));
            Assert.That(hash, Does.Not.Contain("a-token"));
        }
    }
}
