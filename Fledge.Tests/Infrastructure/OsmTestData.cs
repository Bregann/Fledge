using Fledge.Domain.DTOs.OpenStreetMap;

namespace Fledge.Tests.Infrastructure
{
    /// <summary>OpenStreetMap shapes made of straight lines. Points are (longitude, latitude)</summary>
    public static class OsmTestData
    {
        public static OsmElementDto CreateSquareWay(long id = 1, double longitude = 0, double latitude = 52, double size = 0.01, Dictionary<string, string>? tags = null)
        {
            return new OsmElementDto { Type = "way", Id = id, Tags = tags ?? [], Geometry = CreateSquare(longitude, latitude, size) };
        }

        public static OsmElementDto CreateRelation(long id, params OsmMemberDto[] members)
        {
            return new OsmElementDto { Type = "relation", Id = id, Members = [.. members] };
        }

        public static OsmMemberDto CreateMember(string role, List<OsmPointDto> geometry)
        {
            return new OsmMemberDto { Type = "way", Role = role, Geometry = geometry };
        }

        public static List<OsmPointDto> CreateSquare(double longitude, double latitude, double size)
        {
            return CreateLine(
                (longitude, latitude),
                (longitude + size, latitude),
                (longitude + size, latitude + size),
                (longitude, latitude + size),
                (longitude, latitude));
        }

        public static List<OsmPointDto> CreateLine(params (double Longitude, double Latitude)[] points)
        {
            return [.. points.Select(point => new OsmPointDto { Lon = point.Longitude, Lat = point.Latitude })];
        }
    }
}
