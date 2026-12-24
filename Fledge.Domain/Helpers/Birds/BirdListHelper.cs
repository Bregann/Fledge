using Fledge.Domain.Database.Models;
using Fledge.Domain.DTOs.Birds;
using Fledge.Domain.Interfaces.Helpers.Birds;

namespace Fledge.Domain.Helpers.Birds
{
    public class BirdListHelper : IBirdListHelper
    {
        /// <summary>The regulars are the most recorded birds that together make up this share of the records</summary>
        private const double RegularsShare = 0.9;

        /// <summary>Added to each month's top count, so a month with only a few records doesn't call everything likely</summary>
        private const int FewRecordsAllowance = 3;

        // Nests are kept quiet from March to August
        private const int FirstBreedingMonth = 3;
        private const int LastBreedingMonth = 8;

        public List<BirdListEntryDto> CreateBirdList(IReadOnlyCollection<Species> allSpecies, IReadOnlyList<IReadOnlyDictionary<string, int>> monthlyCounts)
        {
            var birds = allSpecies
                .Select(species => (species.Code, Counts: monthlyCounts.Select((counts, index) => GetCount(species, counts, index + 1)).ToArray()))
                .Where(bird => bird.Counts.Sum() > 0)
                .OrderByDescending(bird => bird.Counts.Sum())
                .ThenBy(bird => bird.Code)
                .ToList();

            var topCounts = Enumerable.Range(0, monthlyCounts.Count)
                .Select(month => birds.Select(bird => bird.Counts[month]).DefaultIfEmpty().Max())
                .ToArray();

            var regularsTotal = birds.Sum(bird => bird.Counts.Sum()) * RegularsShare;
            var runningTotal = 0;
            var entries = new List<BirdListEntryDto>();

            foreach (var (code, counts) in birds)
            {
                entries.Add(new BirdListEntryDto
                {
                    SpeciesCode = code,
                    IsRegular = runningTotal < regularsTotal,
                    MonthlyFrequency = [.. counts.Select((count, month) => GetFrequency(count, topCounts[month]))]
                });

                runningTotal += counts.Sum();
            }

            return entries;
        }

        private static int GetCount(Species species, IReadOnlyDictionary<string, int> counts, int month)
        {
            if (species.IsSensitive && month is >= FirstBreedingMonth and <= LastBreedingMonth)
            {
                return 0;
            }

            var genusCount = species.GbifGenusKey == null ? 0 : counts.GetValueOrDefault(species.GbifGenusKey);
            return counts.GetValueOrDefault(species.GbifKey) + genusCount;
        }

        private static int GetFrequency(int count, int topCount)
        {
            // Rounded up, so a bird with any records at all isn't shown as never there
            return (int)Math.Ceiling(100.0 * count / (topCount + FewRecordsAllowance));
        }
    }
}
