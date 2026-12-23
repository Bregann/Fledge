namespace Fledge.Domain.DTOs.Birds.Responses
{
    public class GetBirdDatasetsDto
    {
        public required List<BirdDatasetDto> Datasets { get; set; }
    }
}
