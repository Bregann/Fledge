using Fledge.Domain.DTOs.OpenStreetMap;
using Fledge.Domain.DTOs.Reserves;
using NetTopologySuite.Geometries;

namespace Fledge.Domain.Interfaces.Helpers.Reserves
{
    public interface IReserveShapeHelper
    {
        /// <summary>Null when the element doesn't enclose an area</summary>
        ReserveShapeDto? GetShape(OsmElementDto element);

        /// <summary>A rough area, for a place OpenStreetMap has no outline of</summary>
        ReserveShapeDto GetCircle(double longitude, double latitude, double radiusKm);

        /// <summary>A boundary as the app's map takes it</summary>
        MapBoundary GetCoordinates(MultiPolygon boundary);
    }
}
