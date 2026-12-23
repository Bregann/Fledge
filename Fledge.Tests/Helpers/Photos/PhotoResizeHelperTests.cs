using Fledge.Domain.Helpers.Photos;
using Fledge.Tests.Infrastructure;
using SkiaSharp;
using System.Text;

namespace Fledge.Tests.Helpers.Photos
{
    [TestFixture]
    public class PhotoResizeHelperTests
    {
        private readonly PhotoResizeHelper _photoResizeHelper = new();

        [TestCase(3200, 2400, 640, 480, 1600, 1200)]
        [TestCase(1000, 2000, 320, 640, 800, 1600)]
        [TestCase(300, 200, 300, 200, 300, 200)]
        public void Resize_Photo_KeepsItsShapeAndNeverMakesItBigger(int width, int height, int smallWidth, int smallHeight, int largeWidth, int largeHeight)
        {
            var resized = _photoResizeHelper.Resize(PhotoTestData.CreateJpeg(width, height));

            Assert.That(resized, Is.Not.Null);
            Assert.That(MeasureJpeg(resized.Small), Is.EqualTo((smallWidth, smallHeight)));
            Assert.That(MeasureJpeg(resized.Large), Is.EqualTo((largeWidth, largeHeight)));
        }

        [Test]
        public void Resize_PhotoWithExif_LeavesItOut()
        {
            var photo = PhotoTestData.CreateJpegWithExif("somewhere secret");

            var resized = _photoResizeHelper.Resize(photo);

            Assert.That(Encoding.ASCII.GetString(photo), Does.Contain("somewhere secret"));
            Assert.That(Encoding.ASCII.GetString(resized!.Large), Does.Not.Contain("Exif").And.Not.Contain("somewhere secret"));
            Assert.That(Encoding.ASCII.GetString(resized.Small), Does.Not.Contain("Exif"));
        }

        [Test]
        public void Resize_NotAPhoto_ReturnsNull()
        {
            Assert.That(_photoResizeHelper.Resize("<html>not a photo</html>"u8.ToArray()), Is.Null);
            Assert.That(_photoResizeHelper.Resize([]), Is.Null);
        }

        [Test]
        public void Resize_TooManyPixels_ReturnsNull()
        {
            Assert.That(_photoResizeHelper.Resize(PhotoTestData.CreateJpeg(5100, 5000)), Is.Null);
        }

        private static (int Width, int Height) MeasureJpeg(byte[] data)
        {
            using var codec = SKCodec.Create(new MemoryStream(data));
            Assert.That(codec.EncodedFormat, Is.EqualTo(SKEncodedImageFormat.Jpeg));
            return (codec.Info.Width, codec.Info.Height);
        }
    }
}
