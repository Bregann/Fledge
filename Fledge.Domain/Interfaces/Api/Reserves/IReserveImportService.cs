namespace Fledge.Domain.Interfaces.Api.Reserves
{
    public interface IReserveImportService
    {
        /// <summary>Brings every listed reserve up to date with OpenStreetMap</summary>
        Task ImportReserves();

        /// <summary>Only the listed reserves that aren't in the database yet</summary>
        Task ImportNewReserves();
    }
}
