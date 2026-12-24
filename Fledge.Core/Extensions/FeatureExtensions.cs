using Fledge.Domain.Enums;
using Fledge.Domain.Helpers.Auth;
using Fledge.Domain.Helpers.Birds;
using Fledge.Domain.Helpers.Claude;
using Fledge.Domain.Helpers.Database;
using Fledge.Domain.Helpers.Gbif;
using Fledge.Domain.Helpers.Http;
using Fledge.Domain.Helpers.OpenStreetMap;
using Fledge.Domain.Helpers.Photos;
using Fledge.Domain.Helpers.ProjectMonitor;
using Fledge.Domain.Helpers.Reserves;
using Fledge.Domain.Helpers.Settings;
using Fledge.Domain.Helpers.Sounds;
using Fledge.Domain.Helpers.Starter;
using Fledge.Domain.Interfaces.Api.Auth;
using Fledge.Domain.Interfaces.Api.Birds;
using Fledge.Domain.Interfaces.Api.Photos;
using Fledge.Domain.Interfaces.Api.Reserves;
using Fledge.Domain.Interfaces.Api.Trips;
using Fledge.Domain.Interfaces.Helpers.Auth;
using Fledge.Domain.Interfaces.Helpers.Birds;
using Fledge.Domain.Interfaces.Helpers.Claude;
using Fledge.Domain.Interfaces.Helpers.Database;
using Fledge.Domain.Interfaces.Helpers.Gbif;
using Fledge.Domain.Interfaces.Helpers.Http;
using Fledge.Domain.Interfaces.Helpers.OpenStreetMap;
using Fledge.Domain.Interfaces.Helpers.Photos;
using Fledge.Domain.Interfaces.Helpers.ProjectMonitor;
using Fledge.Domain.Interfaces.Helpers.Reserves;
using Fledge.Domain.Interfaces.Helpers.Settings;
using Fledge.Domain.Interfaces.Helpers.Sounds;
using Fledge.Domain.Interfaces.Helpers.Starter;
using Fledge.Domain.Services.Auth;
using Fledge.Domain.Services.Birds;
using Fledge.Domain.Services.Photos;
using Fledge.Domain.Services.Reserves;
using Fledge.Domain.Services.Trips;

namespace Fledge.Core.Extensions
{
    /// <summary>Fledge's own helpers and services</summary>
    public static class FeatureExtensions
    {
        public static IServiceCollection AddFledgeFeatures(this IServiceCollection services)
        {
            services.AddSingleton<IEnvironmentalSettingHelper, EnvironmentalSettingHelper>();
            services.AddSingleton<IAllowedOriginHelper, AllowedOriginHelper>();
            services.AddScoped<IUserContextHelper, UserContextHelper>();
            services.AddScoped<IDatabaseLockHelper, DatabaseLockHelper>();

            // What a new database is filled from
            services.AddSingleton<IStarterListHelper, StarterListHelper>();

            // Auth
            services.AddSingleton<IRefreshTokenHelper, RefreshTokenHelper>();
            services.AddScoped<IAuthService, AuthService>();
            services.AddScoped<IAccountService, AccountService>();

            // Reserves, imported from OpenStreetMap. Overpass asks callers to say what they are; a big query can take a minute
            services.AddSingleton<IOsmGeometryHelper, OsmGeometryHelper>();
            services.AddSingleton<IReserveShapeHelper, ReserveShapeHelper>();
            services.AddHttpClient<IOverpassClient, OverpassClient>((provider, c) =>
            {
                c.BaseAddress = new Uri(provider.GetRequiredService<IEnvironmentalSettingHelper>().GetEnvironmentalSettingValue(EnvironmentalSettingEnum.OverpassUrl));
                c.Timeout = TimeSpan.FromMinutes(3);
                c.DefaultRequestHeaders.UserAgent.ParseAdd("BirdReserveImport/1.0");
            });
            services.AddScoped<IReserveImportService, ReserveImportService>();
            services.AddScoped<IReserveService, ReserveService>();
            services.AddScoped<IReserveEditService, ReserveEditService>();

            // Birds. Each reserve's list is made from GBIF's records
            services.AddSingleton<IBirdListHelper, BirdListHelper>();
            services.AddSingleton(TimeProvider.System);
            services.AddTransient<GbifPacingHandler>();
            services.AddHttpClient<IGbifClient, GbifClient>(c =>
            {
                c.BaseAddress = new Uri("https://api.gbif.org/");
                // Includes the pacing handler's waits
                c.Timeout = TimeSpan.FromMinutes(5);
                c.DefaultRequestHeaders.UserAgent.ParseAdd("BirdListImport/1.0");
            }).AddHttpMessageHandler<GbifPacingHandler>();
            services.AddScoped<IStarterBirdService, StarterBirdService>();
            services.AddScoped<IBirdListImportService, BirdListImportService>();
            services.AddScoped<IBirdService, BirdService>();

            // Trips and what was found on them
            services.AddScoped<ITripService, TripService>();

            // People's own photos. The folder is a volume, as the logs are
            services.AddSingleton<IPhotoFileHelper>(new PhotoFileHelper(Path.Combine(AppContext.BaseDirectory, "Photos")));
            services.AddSingleton<IPhotoResizeHelper, PhotoResizeHelper>();
            services.AddScoped<IPhotoService, PhotoService>();

            // Suggestions for what's in a photo
            services.AddHttpClient<IClaudeClient, ClaudeClient>();
            services.AddScoped<IBirdSuggestionService, BirdSuggestionService>();

            // The model that knows birds by sound, for devices to download
            services.AddSingleton<ISoundModelHelper>(new SoundModelHelper(Path.Combine(AppContext.BaseDirectory, "Sounds", "model.onnx")));

            // Says that Fledge is running, once a minute
            services.AddHttpClient<IProjectMonitorClient, ProjectMonitorClient>(c => c.Timeout = TimeSpan.FromSeconds(10));

            return services;
        }
    }
}
