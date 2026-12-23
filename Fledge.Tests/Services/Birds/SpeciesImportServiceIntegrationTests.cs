using Fledge.Domain.Enums;
using Fledge.Domain.Services.Birds;
using Fledge.Tests.Infrastructure;
using Microsoft.EntityFrameworkCore;
using MockFactory = Fledge.Tests.Infrastructure.MockFactory;

namespace Fledge.Tests.Services.Birds
{
    [TestFixture]
    public class SpeciesImportServiceIntegrationTests : DatabaseIntegrationTestBase
    {
        [Test]
        public async Task ImportSpecies_NewSpecies_AreAdded()
        {
            var listHelper = MockFactory.CreateSpeciesListHelper(BirdTestData.CreateListedSpecies("robin"), BirdTestData.CreateListedSpecies("wren", sensitive: true));

            await new SpeciesImportService(DbContext, listHelper.Object).ImportSpecies();

            var species = await DbContext.Species.OrderBy(species => species.Code).ToListAsync();
            Assert.That(species.Select(species => species.Name), Is.EqualTo(new[] { "Robin", "Wren" }));
            Assert.That(species.Select(species => species.IsSensitive), Is.EqualTo(new[] { false, true }));
            Assert.That(species[0].Tip, Is.EqualTo("How to spot a robin"));
        }

        [Test]
        public async Task ImportSpecies_KnownSpecies_IsUpdatedInPlace()
        {
            var saved = await TestDatabaseSeedHelper.SeedSpecies(DbContext, "robin", "Redbreast");
            var listHelper = MockFactory.CreateSpeciesListHelper(BirdTestData.CreateListedSpecies("robin"));

            await new SpeciesImportService(DbContext, listHelper.Object).ImportSpecies();

            var species = await DbContext.Species.SingleAsync();
            Assert.That(species.Id, Is.EqualTo(saved.Id));
            Assert.That(species.Name, Is.EqualTo("Robin"));
            Assert.That(species.Sizes, Is.EqualTo(new[] { BirdSize.Robin }));
            Assert.That(species.Colours, Is.EqualTo(new[] { BirdColour.Brown, BirdColour.Orange }));
            Assert.That(species.Places, Is.EqualTo(new[] { BirdPlace.Trees, BirdPlace.Ground }));
            Assert.That(species.Actions, Is.EqualTo(new[] { BirdAction.Walking }));
        }
    }
}
