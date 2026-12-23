namespace Fledge.Domain.DTOs.OpenStreetMap
{
    /// <summary>A way (one line, in Geometry) or a relation (several ways, in Members)</summary>
    public class OsmElementDto
    {
        public required string Type { get; set; }
        public required long Id { get; set; }
        public Dictionary<string, string> Tags { get; set; } = [];
        public List<OsmPointDto> Geometry { get; set; } = [];
        public List<OsmMemberDto> Members { get; set; } = [];

        public string Reference => $"{Type}/{Id}";
    }
}
