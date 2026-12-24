namespace Fledge.Domain.DTOs.Reserves.Responses
{
    /// <summary>An area on OpenStreetMap that could be a reserve</summary>
    public class ReserveAreaDto
    {
        /// <summary>e.g. "way/123"</summary>
        public required string Osm { get; set; }

        public required string Name { get; set; }

        /// <summary>What the map says it is, e.g. "Nature reserve"</summary>
        public required string Kind { get; set; }

        public required string? Operator { get; set; }
        public required double AreaHectares { get; set; }

        /// <summary>As GetReserveDto has it</summary>
        public required double[][][][] Boundary { get; set; }

        /// <summary>One of Fledge's reserves already</summary>
        public required bool IsAdded { get; set; }
    }
}
