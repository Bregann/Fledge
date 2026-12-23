using Fledge.Domain.Database.Context;
using Fledge.Domain.DTOs.Reserves.Responses;
using Fledge.Domain.Interfaces.Api.Reserves;
using Fledge.Domain.Results;
using Microsoft.EntityFrameworkCore;
using NetTopologySuite.Geometries;

namespace Fledge.Domain.Services.Reserves
{
    public class ReserveService(AppDbContext context) : IReserveService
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
                Boundary = [.. reserve.Boundary.Geometries.Cast<Polygon>().Select(GetRings)]
            });
        }

        /// <summary>The outline first, then any holes, as GeoJSON has them</summary>
        private static double[][][] GetRings(Polygon polygon)
        {
            return [.. polygon.InteriorRings.Prepend(polygon.ExteriorRing)
                .Select(ring => ring.Coordinates.Select(point => new[] { Math.Round(point.X, 6), Math.Round(point.Y, 6) }).ToArray())];
        }
    }
}
