using Fledge.Domain.Database.Context;
using Fledge.Domain.DTOs.Reserves.Responses;
using Fledge.Domain.Interfaces.Api.Reserves;
using Fledge.Domain.Interfaces.Helpers.Reserves;
using Fledge.Domain.Results;
using Microsoft.EntityFrameworkCore;

namespace Fledge.Domain.Services.Reserves
{
    public class ReserveService(AppDbContext context, IReserveShapeHelper reserveShapeHelper) : IReserveService
    {
        public async Task<GetReservesDto> GetReserves()
        {
            var reserves = await context.Reserves
                .OrderBy(reserve => reserve.Name)
                .Select(reserve => new ReserveSummaryDto
                {
                    Id = reserve.Id,
                    Name = reserve.Name,
                    County = reserve.County,
                    Latitude = reserve.Location.Y,
                    Longitude = reserve.Location.X
                })
                .ToListAsync();

            return new GetReservesDto { Reserves = reserves };
        }

        public async Task<Result<GetReserveDto>> GetReserve(int reserveId)
        {
            var reserve = await context.Reserves.AsNoTracking().FirstOrDefaultAsync(reserve => reserve.Id == reserveId);

            if (reserve == null)
            {
                return Result<GetReserveDto>.NotFoundFail("That reserve doesn't exist");
            }

            return Result<GetReserveDto>.Ok(new GetReserveDto
            {
                Id = reserve.Id,
                Name = reserve.Name,
                County = reserve.County,
                Operator = reserve.Operator,
                Website = reserve.Website,
                Latitude = reserve.Location.Y,
                Longitude = reserve.Location.X,
                AreaHectares = reserve.AreaHectares,
                IsRoughArea = reserve.OsmReference == null,
                Boundary = reserveShapeHelper.GetCoordinates(reserve.Boundary)
            });
        }
    }
}
