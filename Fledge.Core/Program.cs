using Fledge.Core;
using Fledge.Core.Controllers;
using Fledge.Domain.Database.Context;
using Fledge.Domain.Enums;
using Fledge.Domain.Helpers.Auth;
using Fledge.Domain.Helpers.Birds;
using Fledge.Domain.Helpers.Gbif;
using Fledge.Domain.Helpers.Gemini;
using Fledge.Domain.Helpers.Http;
using Fledge.Domain.Helpers.OpenStreetMap;
using Fledge.Domain.Helpers.Photos;
using Fledge.Domain.Helpers.Reserves;
using Fledge.Domain.Helpers.Settings;
using Fledge.Domain.Helpers.Sounds;
using Fledge.Domain.Helpers.Startup;
using Fledge.Domain.Interfaces.Api.Auth;
using Fledge.Domain.Interfaces.Api.Birds;
using Fledge.Domain.Interfaces.Api.Photos;
using Fledge.Domain.Interfaces.Api.Reserves;
using Fledge.Domain.Interfaces.Api.Trips;
using Fledge.Domain.Interfaces.Helpers.Auth;
using Fledge.Domain.Interfaces.Helpers.Birds;
using Fledge.Domain.Interfaces.Helpers.Gbif;
using Fledge.Domain.Interfaces.Helpers.Gemini;
using Fledge.Domain.Interfaces.Helpers.Http;
using Fledge.Domain.Interfaces.Helpers.OpenStreetMap;
using Fledge.Domain.Interfaces.Helpers.Photos;
using Fledge.Domain.Interfaces.Helpers.Reserves;
using Fledge.Domain.Interfaces.Helpers.Settings;
using Fledge.Domain.Interfaces.Helpers.Sounds;
using Fledge.Domain.Services.Auth;
using Fledge.Domain.Services.Birds;
using Fledge.Domain.Services.Photos;
using Fledge.Domain.Services.Reserves;
using Fledge.Domain.Services.Trips;
using Hangfire;
using Hangfire.Dashboard.BasicAuthorization;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Serilog;
using System.Security.Claims;
using System.Text;
using System.Text.Json.Serialization;
using System.Threading.RateLimiting;
#if DEBUG
using Hangfire.MemoryStorage;
using Testcontainers.PostgreSql;
#else
using Hangfire.PostgreSql;
#endif

#if DEBUG
// Local settings from the nearest .env (see .env.example)
DotNetEnv.Env.TraversePath().Load();
#endif

var loggerConfiguration = new LoggerConfiguration()
    .WriteTo.Async(x => x.File("/app/Logs/log.log", retainedFileCountLimit: 7, rollingInterval: RollingInterval.Day))
    .WriteTo.Console()
    .Enrich.WithProperty("Application", "Fledge-Api" + (Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") == "Development" ? "-Test" : ""));

// Optional. An environment variable rather than an EnvironmentalSetting because logging starts before the database
var seqUrl = Environment.GetEnvironmentVariable("SeqUrl");

if (!string.IsNullOrWhiteSpace(seqUrl))
{
    loggerConfiguration.WriteTo.Seq(seqUrl);
}

Log.Logger = loggerConfiguration.CreateLogger();

Log.Information("Logger Setup");

var builder = WebApplication.CreateBuilder(args);

// It writes four lines for every request to another server, and making the bird lists takes thousands of requests
builder.Logging.AddFilter("System.Net.Http.HttpClient", LogLevel.Warning);

// Add services to the container.

// Enums go over the wire as names ("Seen", "Heard") so the app's types read naturally
builder.Services.AddControllers()
    .AddJsonOptions(options => options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter()));
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddHttpContextAccessor();
builder.Services.AddHealthChecks();

// Add in our own helpers
builder.Services.AddSingleton<IEnvironmentalSettingHelper, EnvironmentalSettingHelper>();
builder.Services.AddSingleton<IAllowedOriginHelper, AllowedOriginHelper>();
builder.Services.AddScoped<IUserContextHelper, UserContextHelper>();

// Auth
builder.Services.AddScoped<IAuthService, AuthService>();

// Reserves, imported from OpenStreetMap. Overpass asks callers to say what they are; a big query can take a minute
builder.Services.AddSingleton<IReserveListHelper, ReserveListHelper>();
builder.Services.AddSingleton<IOsmGeometryHelper, OsmGeometryHelper>();
builder.Services.AddHttpClient<IOverpassClient, OverpassClient>((services, c) =>
{
    c.BaseAddress = new Uri(services.GetRequiredService<IEnvironmentalSettingHelper>().GetEnvironmentalSettingValue(EnvironmentalSettingEnum.OverpassUrl));
    c.Timeout = TimeSpan.FromMinutes(3);
    c.DefaultRequestHeaders.UserAgent.ParseAdd("BirdReserveImport/1.0");
});
builder.Services.AddScoped<IReserveImportService, ReserveImportService>();
builder.Services.AddScoped<IReserveService, ReserveService>();

// Birds. Each reserve's list is made from GBIF's records
builder.Services.AddSingleton<ISpeciesListHelper, SpeciesListHelper>();
builder.Services.AddSingleton<ILookalikeListHelper, LookalikeListHelper>();
builder.Services.AddSingleton<ISeasonalSetListHelper, SeasonalSetListHelper>();
builder.Services.AddSingleton<IBirdListHelper, BirdListHelper>();
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddTransient<GbifPacingHandler>();
builder.Services.AddHttpClient<IGbifClient, GbifClient>(c =>
{
    c.BaseAddress = new Uri("https://api.gbif.org/");
    // Includes the pacing handler's waits
    c.Timeout = TimeSpan.FromMinutes(5);
    c.DefaultRequestHeaders.UserAgent.ParseAdd("BirdListImport/1.0");
}).AddHttpMessageHandler<GbifPacingHandler>();
builder.Services.AddScoped<ISpeciesImportService, SpeciesImportService>();
builder.Services.AddScoped<IBirdListImportService, BirdListImportService>();
builder.Services.AddScoped<IBirdService, BirdService>();

// Trips and what was found on them
builder.Services.AddScoped<ITripService, TripService>();

// People's own photos. The folder is a volume, as the logs are
builder.Services.AddSingleton<IPhotoFileHelper>(new PhotoFileHelper(Path.Combine(AppContext.BaseDirectory, "Photos")));
builder.Services.AddSingleton<IPhotoResizeHelper, PhotoResizeHelper>();
builder.Services.AddScoped<IPhotoService, PhotoService>();

// Suggestions for what's in a photo
builder.Services.AddHttpClient<IGeminiClient, GeminiClient>(c =>
{
    c.BaseAddress = new Uri("https://generativelanguage.googleapis.com/");
    c.Timeout = TimeSpan.FromSeconds(60);
});
builder.Services.AddScoped<IBirdSuggestionService, BirdSuggestionService>();

// The model that knows birds by sound, for devices to download
builder.Services.AddSingleton<ISoundModelHelper>(new SoundModelHelper(Path.Combine(AppContext.BaseDirectory, "Sounds", "model.onnx")));

// Add in the auth
builder.Services.AddAuthorization();

// Expected failures come back from the services as Results, so only unhandled exceptions reach
// the exception handler. ProblemDetails turns those into a generic 500 with no internals exposed
builder.Services.AddProblemDetails();

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = Environment.GetEnvironmentVariable("JwtValidIssuer"),
            ValidAudience = Environment.GetEnvironmentVariable("JwtValidAudience"),
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(Environment.GetEnvironmentVariable("JwtKey")!))
        };

        // Android sends "Authorization: Bearer"; the web sends its HttpOnly cookie
        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                if (string.IsNullOrEmpty(context.Request.Headers.Authorization)
                    && context.Request.Cookies.TryGetValue(AuthController.AccessTokenCookie, out var cookieToken))
                {
                    context.Token = cookieToken;
                }

                return Task.CompletedTask;
            }
        };
    });

// Fledge sits behind a reverse proxy, so the client IP and scheme come from its forwarded headers.
// The proxy's address isn't fixed (Docker network), so trust whichever proxy forwards the request
builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    options.KnownIPNetworks.Clear();
    options.KnownProxies.Clear();
});

builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.AddPolicy(RateLimitPolicies.Login, context => RateLimitPartition.GetFixedWindowLimiter(
        context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
        _ => new FixedWindowRateLimiterOptions
        {
            PermitLimit = 10,
            Window = TimeSpan.FromMinutes(5),
            QueueLimit = 0
        }));
    options.AddPolicy(RateLimitPolicies.SuggestBirds, context => RateLimitPartition.GetFixedWindowLimiter(
        context.User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "unknown",
        _ => new FixedWindowRateLimiterOptions
        {
            PermitLimit = 30,
            Window = TimeSpan.FromHours(1),
            QueueLimit = 0
        }));
});

// The web app is served from its own address (its own container) and calls this API on another, so it needs CORS
// with cookies. The allowed origins come from the WebAppUrl setting (see AllowedOriginHelper); the policy is applied
// in the pipeline once the settings have loaded
builder.Services.AddCors();

#if DEBUG
GlobalConfiguration.Configuration.UseMemoryStorage();

var postgresContainer = new PostgreSqlBuilder("postgis/postgis:16-3.4")
    .WithDatabase("fledgecontainer")
    .WithUsername("testuser")
    .WithPassword("testpass")
    .WithPortBinding(5432, true)
    .Build();

await postgresContainer.StartAsync();

var connectionString = postgresContainer.GetConnectionString();

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseLazyLoadingProxies()
           .UseNpgsql(connectionString, o => o.UseNetTopologySuite()));

builder.Services.AddHangfire(configuration => configuration
        .SetDataCompatibilityLevel(CompatibilityLevel.Version_180)
        .UseSimpleAssemblyNameTypeSerializer()
        .UseRecommendedSerializerSettings()
        .UseMemoryStorage()
        );

#else
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseLazyLoadingProxies()
           .UseNpgsql(Environment.GetEnvironmentVariable("FledgeConnString"), o => o.UseNetTopologySuite()));

GlobalConfiguration.Configuration.UsePostgreSqlStorage(c => c.UseNpgsqlConnection(Environment.GetEnvironmentVariable("FledgeConnString")));

builder.Services.AddHangfire(configuration => configuration
        .SetDataCompatibilityLevel(CompatibilityLevel.Version_180)
        .UseSimpleAssemblyNameTypeSerializer()
        .UseRecommendedSerializerSettings()
        .UsePostgreSqlStorage(c => c.UseNpgsqlConnection(Environment.GetEnvironmentVariable("FledgeConnString")))
        );
#endif

// hangfire
builder.Services.AddHangfireServer(options => options.SchedulePollingInterval = TimeSpan.FromSeconds(10));

var app = builder.Build();

app.UseForwardedHeaders();

#if DEBUG

// Seed the database
using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider.GetRequiredService<AppDbContext>();

    // protection to only run when the connection string is to the test container
    var dbConnectionString = dbContext.Database.GetConnectionString();
    if (!string.IsNullOrEmpty(dbConnectionString) &&
        (dbConnectionString.Contains("127.0.0.1") ||
        dbConnectionString.Contains("fledgecontainer")))
    {
        dbContext.Database.EnsureDeleted();
        dbContext.Database.EnsureCreated();

        await DatabaseSeedHelper.SeedDatabase(dbContext);
    }
}
#else
// Apply any pending migrations. The environmental settings are added to the database by hand
using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    await dbContext.Database.MigrateAsync();
}
#endif

using (var scope = app.Services.CreateScope())
{
    await scope.ServiceProvider.GetRequiredService<ISpeciesImportService>().ImportSpecies();
}

var environmentalSettingHelper = app.Services.GetRequiredService<IEnvironmentalSettingHelper>();
await environmentalSettingHelper.LoadEnvironmentalSettings();

// Fail at startup, not on every browser request, when the web app's address isn't set
var allowedOriginHelper = app.Services.GetRequiredService<IAllowedOriginHelper>();
allowedOriginHelper.EnsureConfigured();

// Configure the HTTP request pipeline.
app.UseExceptionHandler();

app.UseCors(policy => policy
    .SetIsOriginAllowed(allowedOriginHelper.IsAllowedOrigin)
    .AllowAnyHeader()
    .AllowAnyMethod()
    .AllowCredentials());

#if DEBUG
// Not exposed in production, there's no reason to publish a map of every endpoint
app.UseSwagger();
app.UseSwaggerUI();
#else
app.UseHsts();
#endif

app.UseAuthentication();
app.UseAuthorization();

// After signing in, because some limits are per account
app.UseRateLimiter();

app.MapControllers();
app.MapHealthChecks("/health");

var auth = new[] { new BasicAuthAuthorizationFilter(new BasicAuthAuthorizationFilterOptions
{
    RequireSsl = false,
    SslRedirect = false,
    LoginCaseSensitive = true,
    Users = new []
    {
        new BasicAuthAuthorizationUser
        {
            Login = environmentalSettingHelper.GetEnvironmentalSettingValue(EnvironmentalSettingEnum.HangfireUsername),
            PasswordClear = environmentalSettingHelper.GetEnvironmentalSettingValue(EnvironmentalSettingEnum.HangfirePassword)
        }
    }
})};

app.MapHangfireDashboard("/hangfire", new DashboardOptions
{
    Authorization = auth
}, JobStorage.Current);

#if !DEBUG
HangfireJobSetup.SetupRecurringJobs();
#endif

// Fills an empty database, and picks up reserves added to the list by a new version (quick when there are none)
var reservesJobId = BackgroundJob.Enqueue<IReserveImportService>(service => service.ImportNewReserves());

#if !DEBUG
// Takes about three quarters of an hour the first time. In debug the database is new each time, so there each list is made when its
// reserve is first opened instead
BackgroundJob.ContinueJobWith<IBirdListImportService>(reservesJobId, service => service.ImportBirdLists());
#endif

app.Run();
