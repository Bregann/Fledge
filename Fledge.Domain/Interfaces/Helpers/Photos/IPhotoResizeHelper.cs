using Fledge.Domain.DTOs.Photos;

namespace Fledge.Domain.Interfaces.Helpers.Photos
{
    public interface IPhotoResizeHelper
    {
        /// <summary>Null when it isn't a photo, or is too big to open safely</summary>
        ResizedPhotoDto? Resize(byte[] data);
    }
}
