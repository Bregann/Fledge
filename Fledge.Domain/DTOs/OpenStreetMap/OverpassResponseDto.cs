namespace Fledge.Domain.DTOs.OpenStreetMap
{
    public class OverpassResponseDto
    {
        public List<OsmElementDto> Elements { get; set; } = [];

        /// <summary>Set when the query failed part way. Overpass still answers 200, with whatever it had found</summary>
        public string? Remark { get; set; }
    }
}
