using Fledge.Domain.DTOs.Birds.Responses;
using Fledge.Domain.Results;

namespace Fledge.Domain.Interfaces.Api.Birds
{
    public interface IBirdService
    {
        /// <summary>A reserve's bird list. If it hasn't got one yet, this starts making it</summary>
        Task<Result<GetReserveBirdsDto>> GetReserveBirds(int reserveId);

        /// <summary>Every bird in Fledge, by name</summary>
        Task<GetBirdsDto> GetBirds();

        /// <summary>Where the bird lists' records came from, for the credits</summary>
        Task<GetBirdDatasetsDto> GetBirdDatasets();
    }
}
