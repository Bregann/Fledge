using Fledge.Domain.DTOs.Photos;
using Fledge.Domain.Interfaces.Helpers.Photos;
using SkiaSharp;

namespace Fledge.Domain.Helpers.Photos
{
    /// <summary>
    /// Makes every photo again from its pixels. That drops what a camera adds, above all where it was taken, which could give
    /// away a nest or a home
    /// </summary>
    public class PhotoResizeHelper : IPhotoResizeHelper
    {
        private const int SmallSide = 640;
        private const int LargeSide = 1600;
        private const int JpegQuality = 82;

        // The app makes photos smaller than this before sending them. A small file can claim to be huge and use up the memory
        private const long MostPixels = 25_000_000;

        public ResizedPhotoDto? Resize(byte[] data)
        {
            // SKBitmap.Decode throws on data it has no codec for, so find the codec first
            using var codec = SKCodec.Create(new MemoryStream(data));

            if (codec == null || (long)codec.Info.Width * codec.Info.Height is 0 or > MostPixels)
            {
                return null;
            }

            using var source = SKBitmap.Decode(codec);

            if (source == null)
            {
                return null;
            }

            using var image = SKImage.FromBitmap(source);

            return new ResizedPhotoDto { Small = ToJpeg(image, SmallSide), Large = ToJpeg(image, LargeSide) };
        }

        /// <summary>Fits it in a square of this size, without making it any bigger than it was</summary>
        private static byte[] ToJpeg(SKImage image, int longestSide)
        {
            var scale = Math.Min(1f, (float)longestSide / Math.Max(image.Width, image.Height));
            var width = Math.Max(1, (int)MathF.Round(image.Width * scale));
            var height = Math.Max(1, (int)MathF.Round(image.Height * scale));

            using var surface = SKSurface.Create(new SKImageInfo(width, height, SKColorType.Rgba8888, SKAlphaType.Premul));
            surface.Canvas.Clear(SKColors.White);
            // Mipmaps, or a photo made much smaller comes out jagged
            surface.Canvas.DrawImage(image, new SKRect(0, 0, width, height), new SKSamplingOptions(SKFilterMode.Linear, SKMipmapMode.Linear));

            using var snapshot = surface.Snapshot();
            using var encoded = snapshot.Encode(SKEncodedImageFormat.Jpeg, JpegQuality);
            return encoded.ToArray();
        }
    }
}
