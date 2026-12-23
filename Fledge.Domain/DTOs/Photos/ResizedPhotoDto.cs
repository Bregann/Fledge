namespace Fledge.Domain.DTOs.Photos
{
    /// <summary>A photo as JPEGs, with nothing in them about where or when it was taken</summary>
    public class ResizedPhotoDto
    {
        public required byte[] Small { get; set; }
        public required byte[] Large { get; set; }
    }
}
