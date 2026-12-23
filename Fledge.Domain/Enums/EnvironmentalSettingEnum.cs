namespace Fledge.Domain.Enums
{
    public enum EnvironmentalSettingEnum
    {
        HangfireUsername,
        HangfirePassword,

        // The web app's address, the only browser origin allowed to call the API (with cookies), e.g. https://fledge.example.com.
        // Several are comma separated
        WebAppUrl,

        // The Overpass server the reserves are imported from, e.g. https://overpass-api.de/. The public ones refuse some networks
        OverpassUrl
    }
}
