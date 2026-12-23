using Fledge.Domain.DTOs.Photos;
using Fledge.Domain.Enums;
using Fledge.Domain.Helpers.Photos;

namespace Fledge.Tests.Helpers.Photos
{
    [TestFixture]
    public class PhotoFileHelperTests
    {
        private static readonly ResizedPhotoDto Photo = new() { Small = [1], Large = [1, 2, 3] };

        private string _folder = null!;
        private PhotoFileHelper _photoFileHelper = null!;

        [SetUp]
        public void SetUp()
        {
            _folder = Path.Combine(Path.GetTempPath(), $"fledge-photos-{Guid.NewGuid():N}");
            _photoFileHelper = new PhotoFileHelper(_folder);
        }

        [TearDown]
        public void TearDown()
        {
            if (Directory.Exists(_folder))
            {
                Directory.Delete(_folder, recursive: true);
            }
        }

        [TestCase(PhotoSize.Small, 1)]
        [TestCase(PhotoSize.Large, 3)]
        public async Task Open_SavedPhoto_GivesThatSize(PhotoSize size, int length)
        {
            var key = Guid.NewGuid();
            await _photoFileHelper.Save(key, Photo);

            await using var opened = _photoFileHelper.Open(key, size);

            Assert.That(opened!.Length, Is.EqualTo(length));
        }

        [Test]
        public async Task Delete_SavedPhoto_RemovesBothSizesAndLeavesOthers()
        {
            var key = Guid.NewGuid();
            await _photoFileHelper.Save(key, Photo);
            await _photoFileHelper.Save(Guid.NewGuid(), Photo);

            _photoFileHelper.Delete(key);
            _photoFileHelper.Delete(key);

            Assert.That(_photoFileHelper.Open(key, PhotoSize.Small), Is.Null);
            Assert.That(Directory.GetFiles(_folder), Has.Length.EqualTo(2));
        }

        [Test]
        public void NothingSavedYet_FindsAndDeletesNothing()
        {
            Assert.That(_photoFileHelper.Open(Guid.NewGuid(), PhotoSize.Large), Is.Null);
            Assert.That(_photoFileHelper.FindSavedBefore(DateTime.UtcNow), Is.Empty);
            Assert.DoesNotThrow(() => _photoFileHelper.Delete(Guid.NewGuid()));
        }

        [Test]
        public async Task FindSavedBefore_OldAndNewPhotos_FindsTheOldOnce()
        {
            var old = Guid.NewGuid();
            await _photoFileHelper.Save(old, Photo);
            await _photoFileHelper.Save(Guid.NewGuid(), Photo);
            await File.WriteAllTextAsync(Path.Combine(_folder, "someone-elses-large.jpg"), "");

            foreach (var file in Directory.GetFiles(_folder).Where(file => !file.Contains("large") || file.Contains(old.ToString("N")) || file.Contains("someone")))
            {
                File.SetLastWriteTimeUtc(file, DateTime.UtcNow.AddDays(-2));
            }

            Assert.That(_photoFileHelper.FindSavedBefore(DateTime.UtcNow.AddDays(-1)), Is.EqualTo(new[] { old }));
        }
    }
}
