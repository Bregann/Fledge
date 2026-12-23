namespace Fledge.Domain.DTOs.Birds.Responses
{
    public class GetBirdDto
    {
        public required string Code { get; set; }
        public required string Name { get; set; }
        public required string ScientificName { get; set; }
        public required string Tip { get; set; }
        public required string Description { get; set; }

        /// <summary>Left out of the lists from March to August, to keep its nests safe</summary>
        public required bool IsSensitive { get; set; }
    }
}
