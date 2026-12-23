using Fledge.Domain.DTOs.Photos;
using Fledge.Domain.Enums;
using Fledge.Domain.Interfaces.Helpers.Photos;

namespace Fledge.Domain.Helpers.Photos
{
    /// <summary>Keeps photos in a folder, two files each: "{key}-small.jpg" and "{key}-large.jpg"</summary>
    public class PhotoFileHelper(string folder) : IPhotoFileHelper
    {
        private const string LargeEnding = "-large.jpg";

        public async Task Save(Guid key, ResizedPhotoDto photo)
        {
            Directory.CreateDirectory(folder);
            await File.WriteAllBytesAsync(GetPath(key, PhotoSize.Small), photo.Small);
            await File.WriteAllBytesAsync(GetPath(key, PhotoSize.Large), photo.Large);
        }

        public Stream? Open(Guid key, PhotoSize size)
        {
            var path = GetPath(key, size);
            return File.Exists(path) ? File.OpenRead(path) : null;
        }

        public void Delete(Guid key)
        {
            if (Directory.Exists(folder))
            {
                // The large one last, because that's the one FindSavedBefore looks for
                File.Delete(GetPath(key, PhotoSize.Small));
                File.Delete(GetPath(key, PhotoSize.Large));
            }
        }

        public List<Guid> FindSavedBefore(DateTime time)
        {
            if (!Directory.Exists(folder))
            {
                return [];
            }

            return [.. Directory.EnumerateFiles(folder, $"*{LargeEnding}")
                .Where(path => File.GetLastWriteTimeUtc(path) < time)
                .Select(path => Guid.TryParseExact(Path.GetFileName(path)[..^LargeEnding.Length], "N", out var key) ? key : (Guid?)null)
                .OfType<Guid>()];
        }

        private string GetPath(Guid key, PhotoSize size)
        {
            return Path.Combine(folder, $"{key:N}{(size == PhotoSize.Large ? LargeEnding : "-small.jpg")}");
        }
    }
}
