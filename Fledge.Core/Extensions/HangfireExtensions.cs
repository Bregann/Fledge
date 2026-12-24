using Fledge.Domain.Enums;
using Fledge.Domain.Interfaces.Helpers.Settings;
using Hangfire;
using Hangfire.Dashboard.BasicAuthorization;
#if DEBUG
using Hangfire.MemoryStorage;
#else
using Hangfire.PostgreSql;
#endif

namespace Fledge.Core.Extensions
{
    /// <summary>Background jobs, and the dashboard that shows them</summary>
    public static class HangfireExtensions
    {
        public static IServiceCollection AddFledgeHangfire(this IServiceCollection services, string? connectionString)
        {
            // Set here as well as below, because the dashboard and the first jobs need it before anything asks for Hangfire
            GlobalConfiguration.Configuration.UseFledgeStorage(connectionString);

            services.AddHangfire(configuration => configuration
                .SetDataCompatibilityLevel(CompatibilityLevel.Version_180)
                .UseSimpleAssemblyNameTypeSerializer()
                .UseRecommendedSerializerSettings()
                .UseFledgeStorage(connectionString));
            services.AddHangfireServer(options => options.SchedulePollingInterval = TimeSpan.FromSeconds(10));

            return services;
        }

        public static void MapFledgeHangfireDashboard(this IEndpointRouteBuilder endpoints, IEnvironmentalSettingHelper environmentalSettingHelper)
        {
            var authorization = new[] { new BasicAuthAuthorizationFilter(new BasicAuthAuthorizationFilterOptions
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

            endpoints.MapHangfireDashboard("/hangfire", new DashboardOptions
            {
                Authorization = authorization
            }, JobStorage.Current);
        }

        private static void UseFledgeStorage(this IGlobalConfiguration configuration, string? connectionString)
        {
#if DEBUG
            configuration.UseMemoryStorage();
#else
            // Without the sliding timeout, a job that takes over half an hour is taken for abandoned and started again beside itself
            configuration.UsePostgreSqlStorage(
                storage => storage.UseNpgsqlConnection(connectionString),
                new PostgreSqlStorageOptions { UseSlidingInvisibilityTimeout = true });
#endif
        }
    }
}
