using Fledge.Domain.Database.Context;
using Fledge.Domain.Database.Models;
using Fledge.Domain.Interfaces.Api.Birds;
using Fledge.Domain.Interfaces.Helpers.Birds;
using Microsoft.EntityFrameworkCore;

namespace Fledge.Domain.Services.Birds
{
    public class SpeciesImportService(AppDbContext context, ISpeciesListHelper speciesListHelper) : ISpeciesImportService
    {
        public async Task ImportSpecies()
        {
            var saved = await context.Species.ToDictionaryAsync(species => species.Code);

            foreach (var listed in speciesListHelper.GetListedSpecies())
            {
                if (!saved.TryGetValue(listed.Code, out var species))
                {
                    species = new Species
                    {
                        Code = listed.Code,
                        Name = listed.Name,
                        ScientificName = listed.ScientificName,
                        Tip = listed.Tip,
                        Description = listed.Description,
                        Sound = listed.Sound
                    };
                    context.Species.Add(species);
                }

                species.Name = listed.Name;
                species.ScientificName = listed.ScientificName;
                species.Tip = listed.Tip;
                species.Description = listed.Description;
                species.Sound = listed.Sound;
                species.IsSensitive = listed.Sensitive;
                species.Sizes = listed.Sizes;
                species.Colours = listed.Colours;
                species.Places = listed.Places;
                species.Actions = listed.Actions;
            }

            await context.SaveChangesAsync();
        }
    }
}
