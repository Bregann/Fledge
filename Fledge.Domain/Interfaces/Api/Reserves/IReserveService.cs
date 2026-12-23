using Fledge.Domain.DTOs.Reserves.Responses;
using Fledge.Domain.Results;

namespace Fledge.Domain.Interfaces.Api.Reserves
{
    public interface IReserveService
    {
        Task<GetReservesDto> GetReserves();
        Task<Result<GetReserveDto>> GetReserve(int reserveId);
    }
}
