using Fledge.Domain.DTOs.OpenStreetMap;
using Fledge.Domain.DTOs.Reserves;
using Fledge.Domain.Interfaces.Helpers.OpenStreetMap;
using Fledge.Domain.Interfaces.Helpers.Reserves;
using NetTopologySuite.Geometries;

namespace Fledge.Domain.Helpers.Reserves
{
    public class ReserveShapeHelper(IOsmGeometryHelper osmGeometryHelper) : IReserveShapeHelper
    {
        private const int LongestWebsite = 500;

        public ReserveShapeDto? GetShape(OsmElementDto element)
        {
            return osmGeometryHelper.GetBoundary(element) is { } boundary ? CreateShape(boundary, GetWebsite(element)) : null;
        }

        public ReserveShapeDto GetCircle(double longitude, double latitude, double radiusKm)
        {
            return CreateShape(osmGeometryHelper.GetCircle(longitude, latitude, radiusKm), null);
        }

        public MapBoundary GetCoordinates(MultiPolygon boundary)
        {
            return [.. boundary.Geometries.Cast<Polygon>().Select(GetRings)];
        }

        private static MapRing[] GetRings(Polygon polygon)
        {
            return [GetRing(polygon.ExteriorRing), .. polygon.InteriorRings.Select(GetRing)];
        }

        private static MapRing GetRing(LineString ring)
        {
            return [.. ring.Coordinates.Select(GetPoint)];
        }

        private static MapPoint GetPoint(Coordinate point)
        {
            return [Math.Round(point.X, 6), Math.Round(point.Y, 6)];
        }

        private ReserveShapeDto CreateShape(MultiPolygon boundary, string? website)
        {
            return new ReserveShapeDto
            {
                Boundary = boundary,
                Location = boundary.InteriorPoint,
                AreaHectares = osmGeometryHelper.GetAreaHectares(boundary),
                Website = website
            };
        }

        /// <summary>The app opens this as a link and anyone can edit the map, so only a web address will do</summary>
        private static string? GetWebsite(OsmElementDto element)
        {
            var website = (element.Tags.GetValueOrDefault("website") ?? element.Tags.GetValueOrDefault("contact:website"))?.Trim();

            return website?.Length <= LongestWebsite
                && Uri.TryCreate(website, UriKind.Absolute, out var uri)
                && (uri.Scheme == Uri.UriSchemeHttps || uri.Scheme == Uri.UriSchemeHttp)
                ? website
                : null;
        }
    }
}
