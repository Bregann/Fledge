namespace Fledge.Domain.Interfaces.Helpers.Auth
{
    public interface IRefreshTokenHelper
    {
        /// <summary>A new random token, for the device to keep</summary>
        string CreateToken();

        /// <summary>What's stored in place of a token, so nobody can sign in with what's in the database</summary>
        string Hash(string token);
    }
}
