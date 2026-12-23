using SkiaSharp;

namespace Fledge.Tests.Infrastructure
{
    public static class PhotoTestData
    {
        public static byte[] CreateJpeg(int width = 300, int height = 200)
        {
            using var surface = SKSurface.Create(new SKImageInfo(width, height));
            surface.Canvas.Clear(SKColors.Teal);
            using var image = surface.Snapshot();
            using var data = image.Encode(SKEncodedImageFormat.Jpeg, 90);
            return data.ToArray();
        }

        /// <summary>The same with a block of EXIF, which is where cameras put the position</summary>
        public static byte[] CreateJpegWithExif(string text)
        {
            var jpeg = CreateJpeg();
            var exif = "Exif\0\0"u8.ToArray().Concat(System.Text.Encoding.ASCII.GetBytes(text)).ToArray();
            var length = exif.Length + 2;
            return [jpeg[0], jpeg[1], 0xFF, 0xE1, (byte)(length >> 8), (byte)length, .. exif, .. jpeg[2..]];
        }
    }
}
