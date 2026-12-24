using NetTopologySuite.Geometries;

namespace Fledge.Domain.DTOs.Reserves
{
    /// <summary>Everything about a reserve that comes from the map</summary>
    public class ReserveShapeDto
    {
        public required MultiPolygon Boundary { get; set; }

        /// <summary>Where the pin goes: always inside the boundary, unlike a centre point</summary>
        public required Point Location { get; set; }

        public required double AreaHectares { get; set; }
        public string? Website { get; set; }
    }
}
