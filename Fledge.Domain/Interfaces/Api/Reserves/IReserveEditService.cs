using Fledge.Domain.DTOs.Reserves.Requests;
using Fledge.Domain.DTOs.Reserves.Responses;
using Fledge.Domain.Results;

namespace Fledge.Domain.Interfaces.Api.Reserves
{
    /// <summary>Changes to the reserves everyone sees, so only the admin can make them</summary>
    public interface IReserveEditService
    {
        /// <summary>What OpenStreetMap has around a place, to choose a new reserve's outline from</summary>
        Task<Result<FindReserveAreasDto>> FindReserveAreas(double latitude, double longitude);

        Task<Result<AddReserveDto>> AddReserve(AddReserveRequest request);

        Task<Result> UpdateReserve(UpdateReserveRequest request);

        /// <summary>Only one that nobody has been to, because their trips need it</summary>
        Task<Result> DeleteReserve(int reserveId);
    }
}
