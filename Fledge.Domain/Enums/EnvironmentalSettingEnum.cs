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
        OverpassUrl,

        // Optional: a key for Google's Gemini API, which suggests what's in a photo. Without it, that says it isn't set up
        GeminiApiKey,

        // Optional: which Gemini model to ask, e.g. gemini-flash-latest, which is what it uses without this
        GeminiModel,

        // Optional: "false" stops anyone else making an account. The first account can always be made
        AllowSignUps
    }
}
