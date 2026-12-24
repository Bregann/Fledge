namespace Fledge.Domain.Interfaces.Helpers.Database
{
    public interface IDatabaseLockHelper
    {
        /// <summary>Does the work unless something else is already doing it, on this server or another. False when it was left out</summary>
        Task<bool> TryRunAlone(string lockName, Func<Task> work);
    }
}
