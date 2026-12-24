using Fledge.Domain.DTOs.OpenStreetMap;
using NetTopologySuite.Geometries;

namespace Fledge.Domain.Interfaces.Helpers.OpenStreetMap
{
    public interface IOsmGeometryHelper
    {
        /// <summary>The area an element encloses, or null when its lines don't close</summary>
        MultiPolygon? GetBoundary(OsmElementDto element);

        /// <summary>For a place OpenStreetMap has no outline of</summary>
        MultiPolygon GetCircle(double longitude, double latitude, double radiusKm);

        double GetAreaHectares(Geometry geometry);
    }
}
