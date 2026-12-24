using Fledge.Domain.Enums;
using Fledge.Domain.Interfaces.Helpers.Http;
using Fledge.Domain.Interfaces.Helpers.Settings;

namespace Fledge.Domain.Helpers.Http
{
    /// <summary>
    /// A page that calls the API at another address, as the Expo dev server's does, needs CORS for the browser to let it.
    /// The web app's own container passes requests on instead. Only the addresses in the WebAppUrl setting are
    /// allowed: CORS with credentials lets that origin act as the signed-in user. Read on each request, so a changed
    /// setting applies once the settings reload.
    /// </summary>
    public class AllowedOriginHelper(IEnvironmentalSettingHelper environmentalSettingHelper) : IAllowedOriginHelper
    {
        public bool IsAllowedOrigin(string origin)
        {
            var allowed = GetAllowedOrigins();
            return Uri.TryCreate(origin, UriKind.Absolute, out var uri) && allowed.Contains(OriginOf(uri));
        }

        public void EnsureConfigured()
        {
            if (GetAllowedOrigins().Count == 0)
            {
                throw new InvalidOperationException($"The {nameof(EnvironmentalSettingEnum.WebAppUrl)} setting needs the web app's address, e.g. https://fledge.example.com");
            }
        }

        private HashSet<string> GetAllowedOrigins()
        {
            var setting = environmentalSettingHelper.GetEnvironmentalSettingValue(EnvironmentalSettingEnum.WebAppUrl);

            return setting
                .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
                .Select(url => Uri.TryCreate(url, UriKind.Absolute, out var uri) ? OriginOf(uri) : null)
                .OfType<string>()
                .ToHashSet(StringComparer.OrdinalIgnoreCase);
        }

        // Scheme, host and port as a browser writes its Origin header (no path, no trailing slash, default port left out)
        private static string OriginOf(Uri uri) => uri.GetLeftPart(UriPartial.Authority).ToLowerInvariant();
    }
}
