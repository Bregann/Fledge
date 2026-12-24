namespace Fledge.Domain.Interfaces.Helpers.ProjectMonitor
{
    public interface IProjectMonitorClient
    {
        /// <summary>Tells Project Monitor that Fledge is running. Never throws: failures are only logged</summary>
        Task SendHeartbeat();
    }
}
