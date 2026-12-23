using Fledge.Domain.DTOs.Birds;
using Fledge.Domain.Helpers.Birds;

namespace Fledge.Tests.Helpers.Birds
{
    /// <summary>Checks the list itself, which is edited by hand</summary>
    [TestFixture]
    public class SpeciesListHelperTests
    {
        private readonly IReadOnlyList<ListedSpeciesDto> _species = new SpeciesListHelper().GetListedSpecies();

        [Test]
        public void GetListedSpecies_CodesNamesAndKeys_AppearOnce()
        {
            Assert.That(_species, Is.Not.Empty);
            Assert.That(_species.Select(species => species.Code), Is.Unique);
            Assert.That(_species.Select(species => species.Name), Is.Unique);
            Assert.That(_species.SelectMany(species => new[] { species.GbifKey, species.GbifGenusKey }).OfType<string>(), Is.Unique);
        }

        [Test]
        public void GetListedSpecies_CodesAndKeys_AreWellFormed()
        {
            Assert.That(_species.Select(species => species.Code), Has.All.Match("^[a-z]+(-[a-z]+)*$"));
            Assert.That(_species.SelectMany(species => new[] { species.GbifKey, species.GbifGenusKey }).OfType<string>(), Has.All.Match("^[0-9]+$"));
            Assert.That(_species.Select(species => species.ScientificName), Has.All.Match("^[A-Z][a-z]+ [a-z]+$"));
        }

        [Test]
        public void GetListedSpecies_Text_IsThereAndFitsItsPlace()
        {
            // A tip has one line of a phone's list
            Assert.That(_species.Select(species => species.Tip.Length), Has.All.InRange(1, 45));
            Assert.That(_species.Select(species => species.Description.Length), Has.All.InRange(1, 400));
            Assert.That(_species.Select(species => species.Sound.Length), Has.All.InRange(1, 60));
        }

        [Test]
        public void GetListedSpecies_WhatToNotice_IsFilledInOnce()
        {
            using (Assert.EnterMultipleScope())
            {
                foreach (var species in _species)
                {
                    Assert.That(species.Sizes, Is.Unique.And.Count.InRange(1, 2), species.Code);
                    Assert.That(species.Colours, Is.Unique.And.Not.Empty, species.Code);
                    Assert.That(species.Places, Is.Unique.And.Not.Empty, species.Code);
                    Assert.That(species.Actions, Is.Unique.And.Not.Empty, species.Code);
                }
            }
        }
    }
}
