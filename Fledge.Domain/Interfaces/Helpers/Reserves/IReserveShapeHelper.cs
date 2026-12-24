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

        /// <summary>A boundary as GeoJSON has it: polygons, then rings with the outline first, then points as [longitude, latitude]</summary>
        double[][][][] GetCoordinates(MultiPolygon boundary);
    }
}
