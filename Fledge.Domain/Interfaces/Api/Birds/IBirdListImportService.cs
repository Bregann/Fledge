namespace Fledge.Domain.Interfaces.Api.Birds
{
    public interface IBirdListImportService
    {
        /// <summary>Makes the bird lists that are missing or over a month old, one reserve at a time</summary>
        Task ImportBirdLists();

        /// <summary>Makes one reserve's bird list, unless it has one</summary>
        Task ImportMissingBirdList(int reserveId);
    }
}
