namespace Fledge.Domain.DTOs.Gbif
{
    public class GbifFacetDto
    {
        public required string Field { get; set; }
        public List<GbifFacetCountDto> Counts { get; set; } = [];
    }
}
