namespace Fledge.Domain.DTOs.Reserves
{
    /// <summary>One line of the starter list of reserves (Data/Starter/reserves.json). It has either Osm, or a place and a radius</summary>
    public class ListedReserveDto
    {
        /// <summary>Its way or relation in OpenStreetMap, e.g. "relation/123"</summary>
        public string? Osm { get; set; }

        // The middle and size of a circle, for the ones nobody has drawn in OpenStreetMap
        public double? Latitude { get; set; }
        public double? Longitude { get; set; }
        public double? RadiusKm { get; set; }

        public required string Name { get; set; }
        public required string County { get; set; }

        /// <summary>Who looks after it, e.g. "RSPB". Left out when nobody in particular does, or it isn't certain</summary>
        public string? Operator { get; set; }
    }
}
