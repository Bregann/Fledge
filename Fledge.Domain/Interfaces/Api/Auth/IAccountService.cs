namespace Fledge.Domain.Interfaces.Api.Auth
{
    public interface IAccountService
    {
        /// <summary>Deletes the signed-in user's account, with their trips, photos and sessions. It can't be undone</summary>
        Task DeleteAccount();
    }
}
