namespace Fledge.Domain.Interfaces.Api.Birds
{
    public interface ISpeciesImportService
    {
        /// <summary>Brings the database's species up to date with Data/species.json</summary>
        Task ImportSpecies();
    }
}
