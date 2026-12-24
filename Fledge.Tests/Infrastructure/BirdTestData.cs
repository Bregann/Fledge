using Fledge.Domain.Database.Models;
using Fledge.Domain.DTOs.Birds;
using Fledge.Domain.Enums;

namespace Fledge.Tests.Infrastructure
{
    public static class BirdTestData
    {
        /// <summary>A listed species whose GBIF key is its code with "key-" in front</summary>
        public static ListedSpeciesDto CreateListedSpecies(string code, bool sensitive = false)
        {
            return new ListedSpeciesDto
            {
                Code = code,
                Name = char.ToUpperInvariant(code[0]) + code[1..],
                ScientificName = $"Avis {code}",
                GbifKey = $"key-{code}",
                Tip = $"How to spot a {code}",
                Description = $"All about the {code}.",
                Sound = $"The call of the {code}",
                Sensitive = sensitive,
                Sizes = [BirdSize.Robin],
                Colours = [BirdColour.Brown, BirdColour.Orange],
                Places = [BirdPlace.Trees, BirdPlace.Ground],
                Actions = [BirdAction.Walking]
            };
        }

        /// <summary>A saved species, with the same GBIF key as a listed one</summary>
        public static Species CreateSpecies(string code, bool sensitive = false)
        {
            return new Species
            {
                Code = code,
                Name = char.ToUpperInvariant(code[0]) + code[1..],
                ScientificName = $"Avis {code}",
                GbifKey = $"key-{code}",
                Tip = $"How to spot a {code}",
                Description = $"All about the {code}.",
                Sound = $"The call of the {code}",
                IsSensitive = sensitive
            };
        }
    }
}
