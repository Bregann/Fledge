namespace Fledge.Domain.DTOs.Gbif
{
    /// <summary>The counts from a GBIF occurrence search, without the records themselves</summary>
    public class GbifSearchDto
    {
        public required int Count { get; set; }
        public List<GbifFacetDto> Facets { get; set; } = [];
    }
}
