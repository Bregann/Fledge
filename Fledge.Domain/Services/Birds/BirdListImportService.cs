using Fledge.Domain.Database.Context;
using Fledge.Domain.Database.Models;
using Fledge.Domain.Interfaces.Api.Birds;
using Fledge.Domain.Interfaces.Helpers.Birds;
using Fledge.Domain.Interfaces.Helpers.Database;
using Fledge.Domain.Interfaces.Helpers.Gbif;
using Microsoft.EntityFrameworkCore;
using NetTopologySuite.Geometries;
using Serilog;

namespace Fledge.Domain.Services.Birds
{
    public class BirdListImportService(
        AppDbContext context,
        IGbifClient gbifClient,
        IBirdListHelper birdListHelper,
        IDatabaseLockHelper databaseLockHelper) : IBirdListImportService
    {
        private const int RefreshAfterDays = 30;
        private const int YearsOfRecords = 10;

        // Records are often pinned to the car park or the village, so look a little past the boundary
        private const double MarginMetres = 500;

        // With fewer records than this, a month's list is mostly chance. Then the countryside around counts as well
        private const int FewestRecords = 3000;
        private const double SurroundingsMetres = 5000;

        private const double MetresPerDegree = 111_320;

        public async Task ImportBirdLists()
        {
            // It can take three quarters of an hour, so the daily run can start while the one from starting up is still going
            if (!await databaseLockHelper.TryRunAlone(nameof(ImportBirdLists), ImportStaleBirdLists))
            {
                Log.Information("[Bird List Import] Left to the import that's already running");
            }
        }

        public async Task ImportMissingBirdList(int reserveId)
        {
            if (await context.Reserves.AnyAsync(reserve => reserve.Id == reserveId && reserve.BirdsImportedAt == null))
            {
                await ImportBirdList(reserveId);
            }
        }

        private async Task ImportStaleBirdLists()
        {
            var staleDate = DateTime.UtcNow.AddDays(-RefreshAfterDays);
            var reserveIds = await context.Reserves
                .Where(reserve => reserve.BirdsImportedAt == null || reserve.BirdsImportedAt < staleDate)
                .OrderBy(reserve => reserve.BirdsImportedAt != null)
                .ThenBy(reserve => reserve.BirdsImportedAt)
                .ThenBy(reserve => reserve.Id)
                .Select(reserve => reserve.Id)
                .ToListAsync();

            // Each is saved as it's done, so if GBIF stops answering the next run carries on from there
            foreach (var reserveId in reserveIds)
            {
                await ImportBirdList(reserveId);
            }

            Log.Information($"[Bird List Import] Made {reserveIds.Count} bird lists");
        }

        private async Task ImportBirdList(int reserveId)
        {
            var reserve = await context.Reserves.AsNoTracking().FirstAsync(reserve => reserve.Id == reserveId);
            var lastYear = DateTime.UtcNow.Year;
            var firstYear = lastYear - YearsOfRecords;

            var area = GetArea(reserve, MarginMetres);
            var datasets = await gbifClient.GetDatasetCounts(area, firstYear, lastYear);
            var includeSurroundings = datasets.Values.Sum() < FewestRecords;

            if (includeSurroundings)
            {
                area = GetArea(reserve, SurroundingsMetres);
                datasets = await gbifClient.GetDatasetCounts(area, firstYear, lastYear);
            }

            var monthlyCounts = new List<IReadOnlyDictionary<string, int>>();

            for (var month = 1; month <= 12; month++)
            {
                monthlyCounts.Add(await gbifClient.GetSpeciesCounts(area, firstYear, lastYear, month));
            }

            await SaveDatasets(datasets.Keys);
            await SaveBirdList(reserve, monthlyCounts, includeSurroundings);
        }

        private async Task SaveBirdList(Reserve reserve, List<IReadOnlyDictionary<string, int>> monthlyCounts, bool includeSurroundings)
        {
            var species = await context.Species.AsNoTracking().ToListAsync();
            var speciesIds = species.ToDictionary(bird => bird.Code, bird => bird.Id);
            var birds = birdListHelper.CreateBirdList(species, monthlyCounts)
                .Select(entry => new ReserveSpecies
                {
                    ReserveId = reserve.Id,
                    SpeciesId = speciesIds[entry.SpeciesCode],
                    IsRegular = entry.IsRegular,
                    MonthlyFrequency = entry.MonthlyFrequency
                })
                .ToList();

            await using var transaction = await context.Database.BeginTransactionAsync();

            // Updating the reserve first makes a second import of the same one wait for this to finish
            await context.Reserves
                .Where(saved => saved.Id == reserve.Id)
                .ExecuteUpdateAsync(update => update
                    .SetProperty(saved => saved.BirdsImportedAt, DateTime.UtcNow)
                    .SetProperty(saved => saved.BirdsIncludeSurroundings, includeSurroundings));
            await context.ReserveSpecies.Where(saved => saved.ReserveId == reserve.Id).ExecuteDeleteAsync();

            context.ReserveSpecies.AddRange(birds);
            await context.SaveChangesAsync();
            await transaction.CommitAsync();

            // There are thousands of these across all the reserves, and nothing here needs them again
            context.ChangeTracker.Clear();
            Log.Information($"[Bird List Import] {reserve.Name}: {birds.Count} birds, {birds.Count(bird => bird.IsRegular)} of them regulars");
        }

        private async Task SaveDatasets(IEnumerable<Guid> datasetKeys)
        {
            var savedKeys = await context.BirdDatasets.Select(dataset => dataset.Key).ToListAsync();

            foreach (var key in datasetKeys.Except(savedKeys))
            {
                var title = await gbifClient.GetDatasetTitle(key);

                // Another reserve's import can be running and get here first, and EF can't add a row only if it's missing
                await context.Database.ExecuteSqlAsync(
                    $"""INSERT INTO "BirdDatasets" ("Key", "Title") VALUES ({key}, {title}) ON CONFLICT DO NOTHING""");
            }
        }

        /// <summary>The rectangle around a reserve, with a margin on every side</summary>
        private static Envelope GetArea(Reserve reserve, double marginMetres)
        {
            var area = reserve.Boundary.EnvelopeInternal.Copy();
            var latitudeMargin = marginMetres / MetresPerDegree;
            area.ExpandBy(latitudeMargin / Math.Cos(reserve.Location.Y * Math.PI / 180), latitudeMargin);
            return area;
        }
    }
}
