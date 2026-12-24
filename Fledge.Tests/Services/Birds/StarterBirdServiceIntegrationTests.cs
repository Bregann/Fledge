using Fledge.Domain.DTOs.Birds;
using Fledge.Domain.Enums;
using Fledge.Domain.Helpers.Starter;
using Fledge.Domain.Interfaces.Helpers.Starter;
using Fledge.Domain.Services.Birds;
using Fledge.Tests.Infrastructure;
using Microsoft.EntityFrameworkCore;
using MockFactory = Fledge.Tests.Infrastructure.MockFactory;

namespace Fledge.Tests.Services.Birds
{
    [TestFixture]
    public class StarterBirdServiceIntegrationTests : DatabaseIntegrationTestBase
    {
        private static readonly ListedSpeciesDto Robin = BirdTestData.CreateListedSpecies("robin");
        private static readonly ListedSpeciesDto Wren = BirdTestData.CreateListedSpecies("wren", sensitive: true);

        [Test]
        public async Task AddStarterBirds_EmptyDatabase_CopiesEverything()
        {
            var lookalikes = new ListedLookalikesDto
            {
                First = "wren",
                Second = "robin",
                Checks = [new() { What = "The tail", First = "Cocked", Second = "Level" }, new() { What = "The breast", First = "Brown", Second = "Orange" }]
            };
            var set = new SeasonalSetDto { Code = "garden", Name = "Garden birds", Hint = "Look in a garden", Months = [12, 1], Birds = ["wren", "robin"] };

            await AddStarterBirds(MockFactory.CreateStarterListHelper([Robin, Wren], [lookalikes], [set]).Object);

            var species = await DbContext.Species.OrderBy(species => species.Code).ToListAsync();
            var pair = await DbContext.Lookalikes.SingleAsync();
            var savedSet = await DbContext.SeasonalSets.SingleAsync();

            using (Assert.EnterMultipleScope())
            {
                Assert.That(species.Select(species => species.Name), Is.EqualTo(new[] { "Robin", "Wren" }));
                Assert.That(species.Select(species => species.IsSensitive), Is.EqualTo(new[] { false, true }));
                Assert.That(species[0].GbifKey, Is.EqualTo("key-robin"));
                Assert.That(species[0].Colours, Is.EqualTo(new[] { BirdColour.Brown, BirdColour.Orange }));
                Assert.That((pair.First.Code, pair.Second.Code), Is.EqualTo(("wren", "robin")));
                Assert.That(pair.Checks.OrderBy(check => check.Position).Select(check => check.What), Is.EqualTo(new[] { "The tail", "The breast" }));
                Assert.That(savedSet.Species.OrderBy(bird => bird.Position).Select(bird => bird.Species.Code), Is.EqualTo(new[] { "wren", "robin" }));
            }
        }

        [Test]
        public async Task AddStarterBirds_ChangedAndRemovedSince_StayThatWay()
        {
            var listHelper = MockFactory.CreateStarterListHelper([Robin, Wren]).Object;
            await AddStarterBirds(listHelper);
            await DbContext.Species.Where(species => species.Code == "robin").ExecuteUpdateAsync(update => update.SetProperty(species => species.Tip, "My own tip"));
            await DbContext.Species.Where(species => species.Code == "wren").ExecuteDeleteAsync();

            await AddStarterBirds(listHelper);

            var species = await DbContext.Species.SingleAsync();
            Assert.That((species.Code, species.Tip), Is.EqualTo(("robin", "My own tip")));
        }

        [Test]
        public async Task AddStarterBirds_NewLineInANewVersion_IsAddedToTheRest()
        {
            await AddStarterBirds(MockFactory.CreateStarterListHelper([Robin]).Object);

            await AddStarterBirds(MockFactory.CreateStarterListHelper([Robin, Wren]).Object);

            Assert.That(await DbContext.Species.CountAsync(), Is.EqualTo(2));
        }

        [Test]
        public async Task AddStarterBirds_DatabaseFromBeforeTheListsWereTracked_FillsInTheSameRow()
        {
            var saved = await TestDatabaseSeedHelper.SeedSpecies(DbContext, "robin", "Redbreast");

            await AddStarterBirds(MockFactory.CreateStarterListHelper([Robin]).Object);

            var species = await DbContext.Species.SingleAsync();
            Assert.That((species.Id, species.Name, species.GbifKey), Is.EqualTo((saved.Id, "Robin", "key-robin")));
        }

        [Test]
        public async Task AddStarterBirds_BirdRemovedBeforeItsPairCame_LeavesThePairOut()
        {
            await AddStarterBirds(MockFactory.CreateStarterListHelper([Robin, Wren]).Object);
            await DbContext.Species.Where(species => species.Code == "wren").ExecuteDeleteAsync();
            var lookalikes = new ListedLookalikesDto { First = "wren", Second = "robin", Checks = [] };
            var set = new SeasonalSetDto { Code = "garden", Name = "Garden birds", Hint = "Look in a garden", Months = [12], Birds = ["wren", "robin"] };

            await AddStarterBirds(MockFactory.CreateStarterListHelper([Robin, Wren], [lookalikes], [set]).Object);

            Assert.That(await DbContext.Lookalikes.AnyAsync(), Is.False);
            Assert.That((await DbContext.SeasonalSets.SingleAsync()).Species.Single().Species.Code, Is.EqualTo("robin"));
        }

        /// <summary>The database has limits on lengths that the lists have to fit</summary>
        [Test]
        public async Task AddStarterBirds_RealLists_FitTheDatabase()
        {
            var listHelper = new StarterListHelper();

            await AddStarterBirds(listHelper);

            Assert.That(await DbContext.Species.CountAsync(), Is.EqualTo(listHelper.GetSpecies().Count));
            Assert.That(await DbContext.Lookalikes.CountAsync(), Is.EqualTo(listHelper.GetLookalikes().Count));
            Assert.That(await DbContext.SeasonalSets.CountAsync(), Is.EqualTo(listHelper.GetSeasonalSets().Count));
        }

        /// <summary>Each time with nothing remembered, as when Fledge starts</summary>
        private async Task AddStarterBirds(IStarterListHelper listHelper)
        {
            DbContext.ChangeTracker.Clear();
            await new StarterBirdService(DbContext, listHelper).AddStarterBirds();
            DbContext.ChangeTracker.Clear();
        }
    }
}
