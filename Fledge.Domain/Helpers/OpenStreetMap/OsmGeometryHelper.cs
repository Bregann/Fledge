using Fledge.Domain.DTOs.OpenStreetMap;
using Fledge.Domain.Interfaces.Helpers.OpenStreetMap;
using NetTopologySuite.Geometries;
using NetTopologySuite.Geometries.Utilities;
using NetTopologySuite.Operation.Polygonize;
using NetTopologySuite.Operation.Union;
using NetTopologySuite.Simplify;

namespace Fledge.Domain.Helpers.OpenStreetMap
{
    public class OsmGeometryHelper : IOsmGeometryHelper
    {
        private const double MetresPerDegree = 111_195;
        private const double SquareMetresPerHectare = 10_000;

        // About five metres: far less detail than OpenStreetMap has, and still more than a phone can show
        private const double SimplifyToleranceDegrees = 0.00005;

        private const int CirclePoints = 48;

        private static readonly GeometryFactory Factory = new(new PrecisionModel(), 4326);

        public MultiPolygon? GetBoundary(OsmElementDto element)
        {
            var ways = element.Type == "way"
                ? [element.Geometry]
                : element.Members.Where(member => member.Type == "way" && member.Role != "inner").Select(member => member.Geometry);
            var holes = element.Members.Where(member => member.Type == "way" && member.Role == "inner").Select(member => member.Geometry);

            var area = GetEnclosedArea(ways);

            if (area.IsEmpty)
            {
                return null;
            }

            var simplified = TopologyPreservingSimplifier.Simplify(area.Difference(GetEnclosedArea(holes)), SimplifyToleranceDegrees);
            var polygons = PolygonExtracter.GetPolygons(GeometryFixer.Fix(simplified)).Cast<Polygon>().ToArray();

            return polygons.Length == 0 ? null : Factory.CreateMultiPolygon(polygons);
        }

        public MultiPolygon GetCircle(double longitude, double latitude, double radiusKm)
        {
            var height = radiusKm * 1000 / MetresPerDegree;
            var width = height / Math.Cos(latitude * Math.PI / 180);
            var points = Enumerable.Range(0, CirclePoints)
                .Select(index => 2 * Math.PI * index / CirclePoints)
                .Select(angle => new Coordinate(longitude + (width * Math.Cos(angle)), latitude + (height * Math.Sin(angle))))
                .ToList();

            return Factory.CreateMultiPolygon([Factory.CreatePolygon([.. points, points[0].Copy()])]);
        }

        public double GetAreaHectares(Geometry geometry)
        {
            // A degree of longitude shrinks towards the poles. Close enough (within 1%) for something the size of a reserve
            var latitude = geometry.EnvelopeInternal.Centre.Y;
            var squareMetresPerSquareDegree = MetresPerDegree * MetresPerDegree * Math.Cos(latitude * Math.PI / 180);

            return geometry.Area * squareMetresPerSquareDegree / SquareMetresPerHectare;
        }

        /// <summary>One boundary is often split across several ways that only close when joined end to end</summary>
        private static Geometry GetEnclosedArea(IEnumerable<List<OsmPointDto>> ways)
        {
            var lines = ways
                .Where(points => points.Count > 1)
                .Select(points => (Geometry)Factory.CreateLineString([.. points.Select(point => new Coordinate(point.Lon, point.Lat))]))
                .ToList();

            if (lines.Count == 0)
            {
                return Factory.CreatePolygon();
            }

            var polygonizer = new Polygonizer();
            // Unioning first splits lines where they cross, which the polygonizer needs
            polygonizer.Add(UnaryUnionOp.Union(lines));

            return UnaryUnionOp.Union(polygonizer.GetPolygons()) ?? Factory.CreatePolygon();
        }
    }
}
