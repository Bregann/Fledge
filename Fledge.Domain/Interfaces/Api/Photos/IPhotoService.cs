using Fledge.Domain.DTOs.Photos.Requests;
using Fledge.Domain.DTOs.Photos.Responses;
using Fledge.Domain.Results;

namespace Fledge.Domain.Interfaces.Api.Photos
{
    public interface IPhotoService
    {
        Task<Result<PhotoDto>> SavePhoto(SavePhotoRequest request, Stream file);

        Task DeletePhoto(Guid photoId);

        /// <summary>Deletes the files of photos that went with a deleted trip, or a bird taken off one</summary>
        Task DeleteUnusedFiles();
    }
}
