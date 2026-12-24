using Fledge.Domain.Interfaces.Helpers.Auth;
using System.Security.Cryptography;
using System.Text;

namespace Fledge.Domain.Helpers.Auth
{
    public class RefreshTokenHelper : IRefreshTokenHelper
    {
        public string CreateToken()
        {
            return Convert.ToBase64String(RandomNumberGenerator.GetBytes(128));
        }

        // Unlike a password, a token is long and random, so it can't be guessed and doesn't need a slow hash
        public string Hash(string token)
        {
            return Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(token)));
        }
    }
}
