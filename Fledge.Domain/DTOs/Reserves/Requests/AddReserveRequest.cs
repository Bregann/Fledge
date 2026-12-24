using System.ComponentModel.DataAnnotations;

namespace Fledge.Domain.DTOs.Reserves.Requests
{
    /// <summary>A new reserve, with either an outline from OpenStreetMap or a circle</summary>
    public class AddReserveRequest
    {
        [MaxLength(200)]
        public required string Name { get; set; }

        [MaxLength(200)]
        public required string County { get; set; }

        [MaxLength(400)]
        public string? Operator { get; set; }

        /// <summary>One of the areas from FindReserveAreas, e.g. "way/123"</summary>
        [MaxLength(40)]
        public string? Osm { get; set; }

        // The circle, when there's no Osm
        public double? Latitude { get; set; }
        public double? Longitude { get; set; }
        public double? RadiusKm { get; set; }
    }
}
