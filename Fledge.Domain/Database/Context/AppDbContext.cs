using Fledge.Domain.Database.Models;
using Microsoft.EntityFrameworkCore;

namespace Fledge.Domain.Database.Context
{
    public partial class AppDbContext(DbContextOptions options) : DbContext(options)
    {
        public DbSet<EnvironmentalSetting> EnvironmentalSettings { get; set; } = null!;
        public DbSet<User> Users { get; set; } = null!;
        public DbSet<UserRefreshToken> UserRefreshTokens { get; set; } = null!;
        public DbSet<Reserve> Reserves { get; set; } = null!;
        public DbSet<Species> Species { get; set; } = null!;
        public DbSet<Lookalike> Lookalikes { get; set; } = null!;
        public DbSet<LookalikeCheck> LookalikeChecks { get; set; } = null!;
        public DbSet<SeasonalSet> SeasonalSets { get; set; } = null!;
        public DbSet<StarterItem> StarterItems { get; set; } = null!;
        public DbSet<ReserveSpecies> ReserveSpecies { get; set; } = null!;
        public DbSet<BirdDataset> BirdDatasets { get; set; } = null!;
        public DbSet<Trip> Trips { get; set; } = null!;
        public DbSet<Sighting> Sightings { get; set; } = null!;
        public DbSet<UnsureSighting> UnsureSightings { get; set; } = null!;
        public DbSet<Photo> Photos { get; set; } = null!;

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.HasPostgresExtension("postgis");
        }
    }
}
