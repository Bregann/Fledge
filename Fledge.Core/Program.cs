using Fledge.Core.Extensions;
using Fledge.Domain.Database.Context;
using Fledge.Domain.Helpers.Startup;
using Fledge.Domain.Interfaces.Api.Birds;
using Fledge.Domain.Interfaces.Api.Reserves;
using Fledge.Domain.Interfaces.Helpers.Http;
using Fledge.Domain.Interfaces.Helpers.Settings;
using Hangfire;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.EntityFrameworkCore;
using Serilog;
using System.Text.Json.Serialization;
#if DEBUG
using Testcontainers.PostgreSql;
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

// Enums go over the wire as names ("Seen", "Heard") so the app's types read naturally
builder.Services.AddControllers()
    .AddJsonOptions(options => options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter()));
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddHttpContextAccessor();

// Unhealthy when the database can't be reached
builder.Services.AddHealthChecks().AddDbContextCheck<AppDbContext>();

builder.Services.AddFledgeFeatures();
builder.Services.AddFledgeAuthentication();
builder.Services.AddFledgeRateLimits();

// Expected failures come back from the services as Results, so only unhandled exceptions reach
// the exception handler. ProblemDetails turns those into a generic 500 with no internals exposed
builder.Services.AddProblemDetails();

// Fledge sits behind a reverse proxy, so the client IP and scheme come from its forwarded headers.
// The proxy's address isn't fixed (Docker network), so trust whichever proxy forwards the request
builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    options.KnownIPNetworks.Clear();
    options.KnownProxies.Clear();
});

// The web app's container passes its requests on to here, but the Expo dev server's page calls this API itself, so it needs CORS
// with cookies. The allowed origins come from the WebAppUrl setting (see AllowedOriginHelper); the policy is applied
// in the pipeline once the settings have loaded
builder.Services.AddCors();

#if DEBUG
var postgresContainer = new PostgreSqlBuilder("postgis/postgis:17-3.6")
    .WithDatabase("fledgecontainer")
    .WithUsername("testuser")
    .WithPassword("testpass")
    .WithPortBinding(5432, true)
    .Build();

await postgresContainer.StartAsync();

var connectionString = postgresContainer.GetConnectionString();
#else
var connectionString = Environment.GetEnvironmentVariable("FledgeConnString");
#endif

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseLazyLoadingProxies()
           .UseNpgsql(connectionString, o => o.UseNetTopologySuite()));

builder.Services.AddFledgeHangfire(connectionString);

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
    await scope.ServiceProvider.GetRequiredService<IStarterBirdService>().AddStarterBirds();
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

app.MapFledgeHangfireDashboard(environmentalSettingHelper);

#if !DEBUG
HangfireJobSetup.SetupRecurringJobs();
#endif

// Fills an empty database, and picks up reserves a new version has added to the starter list (quick when there are none)
var reservesJobId = BackgroundJob.Enqueue<IReserveImportService>(service => service.AddStarterReserves());

#if !DEBUG
// Takes over two hours the first time. In debug the database is new each time, so there each list is made when its
// reserve is first opened instead
BackgroundJob.ContinueJobWith<IBirdListImportService>(reservesJobId, service => service.ImportBirdLists());
#endif

app.Run();
