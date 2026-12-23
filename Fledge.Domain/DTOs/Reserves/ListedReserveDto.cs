namespace Fledge.Domain.DTOs.Reserves
{
    /// <summary>One line of the hand-picked list (Data/reserves.json)</summary>
    public class ListedReserveDto
    {
        /// <summary>Its way or relation in OpenStreetMap, e.g. "relation/123"</summary>
        public required string Osm { get; set; }

        public required string Name { get; set; }
        public required string County { get; set; }
    }
}
