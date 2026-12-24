namespace Fledge.Domain.Interfaces.Api.Reserves
{
    public interface IReserveImportService
    {
        /// <summary>Copies the starter reserves into the database, leaving out any that were copied before</summary>
        Task AddStarterReserves();

        /// <summary>Brings every reserve's boundary up to date with OpenStreetMap</summary>
        Task RefreshBoundaries();
    }
}
