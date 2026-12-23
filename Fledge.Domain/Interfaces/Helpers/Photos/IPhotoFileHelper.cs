using Fledge.Domain.DTOs.Photos;
using Fledge.Domain.Enums;

namespace Fledge.Domain.Interfaces.Helpers.Photos
{
    public interface IPhotoFileHelper
    {
        Task Save(Guid key, ResizedPhotoDto photo);

        /// <summary>Null when there's no such photo</summary>
        Stream? Open(Guid key, PhotoSize size);

        void Delete(Guid key);

        /// <summary>The keys of the photos saved before a time</summary>
        List<Guid> FindSavedBefore(DateTime time);
    }
}
