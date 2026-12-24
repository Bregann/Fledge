namespace Fledge.Domain.Interfaces.Api.Birds
{
    public interface IStarterBirdService
    {
        /// <summary>Copies the starter birds, lookalikes and seasonal sets into the database, leaving out any that were copied before</summary>
        Task AddStarterBirds();
    }
}
