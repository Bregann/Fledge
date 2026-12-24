using Fledge.Domain.Database.Context;
using Fledge.Domain.Database.Models;
using Fledge.Domain.DTOs.Birds;
using Fledge.Domain.Enums;
using Fledge.Domain.Interfaces.Api.Birds;
using Fledge.Domain.Interfaces.Helpers.Starter;
using Microsoft.EntityFrameworkCore;
using Serilog;

namespace Fledge.Domain.Services.Birds
{
    public class StarterBirdService(AppDbContext context, IStarterListHelper starterListHelper) : IStarterBirdService
    {
        public async Task AddStarterBirds()
        {
            var species = await context.Species.ToDictionaryAsync(species => species.Code);

            var newSpecies = await TakeNew(StarterList.Species, starterListHelper.GetSpecies(), listed => listed.Code);
            newSpecies.ForEach(listed => AddSpecies(species, listed));

            var newLookalikes = await TakeNew(StarterList.Lookalikes, starterListHelper.GetLookalikes(), listed => $"{listed.First}+{listed.Second}");
            // One of the birds can have been removed here since
            var lookalikes = newLookalikes.Where(listed => species.ContainsKey(listed.First) && species.ContainsKey(listed.Second)).ToList();
            context.Lookalikes.AddRange(lookalikes.Select(listed => CreateLookalike(species, listed)));

            var newSets = await TakeNew(StarterList.SeasonalSets, starterListHelper.GetSeasonalSets(), listed => listed.Code);
            context.SeasonalSets.AddRange(newSets.Select(listed => CreateSeasonalSet(species, listed)));

            // All together, so a list can't be left half copied
            await context.SaveChangesAsync();
            Log.Information($"[Starter Birds] Added {newSpecies.Count} birds, {lookalikes.Count} lookalikes and {newSets.Count} seasonal sets");
        }

        /// <summary>The lines that haven't been copied before, which this marks as copied</summary>
        private async Task<List<T>> TakeNew<T>(StarterList list, IReadOnlyList<T> listed, Func<T, string> getKey)
        {
            var copied = await context.StarterItems.Where(item => item.List == list).Select(item => item.Key).ToListAsync();
            var added = listed.ExceptBy(copied, getKey).ToList();
            context.StarterItems.AddRange(added.Select(line => new StarterItem { List = list, Key = getKey(line) }));
            return added;
        }

        /// <summary>Databases from before the starter lists were kept track of have some of the birds already, with less about them</summary>
        private void AddSpecies(Dictionary<string, Species> saved, ListedSpeciesDto listed)
        {
            if (!saved.TryGetValue(listed.Code, out var species))
            {
                species = new Species
                {
                    Code = listed.Code,
                    Name = listed.Name,
                    ScientificName = listed.ScientificName,
                    GbifKey = listed.GbifKey,
                    Tip = listed.Tip,
                    Description = listed.Description,
                    Sound = listed.Sound
                };
                context.Species.Add(species);
                saved.Add(listed.Code, species);
            }

            species.Name = listed.Name;
            species.ScientificName = listed.ScientificName;
            species.GbifKey = listed.GbifKey;
            species.GbifGenusKey = listed.GbifGenusKey;
            species.Tip = listed.Tip;
            species.Description = listed.Description;
            species.Sound = listed.Sound;
            species.IsSensitive = listed.Sensitive;
            species.Sizes = listed.Sizes;
            species.Colours = listed.Colours;
            species.Places = listed.Places;
            species.Actions = listed.Actions;
        }

        private static Lookalike CreateLookalike(Dictionary<string, Species> species, ListedLookalikesDto listed)
        {
            return new Lookalike
            {
                First = species[listed.First],
                Second = species[listed.Second],
                Note = listed.Note,
                Checks = [.. listed.Checks.Select((check, index) => new LookalikeCheck { Position = index, What = check.What, First = check.First, Second = check.Second })]
            };
        }

        private static SeasonalSet CreateSeasonalSet(Dictionary<string, Species> species, SeasonalSetDto listed)
        {
            return new SeasonalSet
            {
                Code = listed.Code,
                Name = listed.Name,
                Hint = listed.Hint,
                Months = listed.Months,
                Species = [.. listed.Birds.Where(species.ContainsKey).Select((code, index) => new SeasonalSetSpecies { Species = species[code], Position = index })]
            };
        }
    }
}
