namespace Fledge.Domain.DTOs.Reserves.Responses
{
    public class GetReserveDto
    {
        public required int Id { get; set; }
        public required string Name { get; set; }
        public required string County { get; set; }
        public required string? Operator { get; set; }
        public required string? Website { get; set; }
        public required double Latitude { get; set; }
        public required double Longitude { get; set; }
        public required double AreaHectares { get; set; }

        /// <summary>Its boundary is only a circle around about the right place</summary>
        public required bool IsRoughArea { get; set; }

        /// <summary>The coordinates of a GeoJSON MultiPolygon: polygons, then rings, then points as [longitude, latitude]</summary>
        public required double[][][][] Boundary { get; set; }
    }
}
