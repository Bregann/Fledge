namespace Fledge.Domain.DTOs.OpenStreetMap
{
    public class OsmMemberDto
    {
        public required string Type { get; set; }

        /// <summary>"outer" or "inner" (a hole). Sometimes left blank, which means outer</summary>
        public string Role { get; set; } = "";

        public List<OsmPointDto> Geometry { get; set; } = [];
    }
}
