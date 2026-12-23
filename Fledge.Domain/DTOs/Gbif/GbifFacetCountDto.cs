namespace Fledge.Domain.DTOs.Gbif
{
    public class GbifFacetCountDto
    {
        /// <summary>What was counted: a species or dataset key, depending on the facet</summary>
        public required string Name { get; set; }

        public required int Count { get; set; }
    }
}
