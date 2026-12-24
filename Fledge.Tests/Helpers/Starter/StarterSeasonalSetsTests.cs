using Fledge.Domain.DTOs.Birds;
using Fledge.Domain.Helpers.Starter;

namespace Fledge.Tests.Helpers.Starter
{
    /// <summary>Checks the list itself, which is edited by hand</summary>
    [TestFixture]
    public class StarterSeasonalSetsTests
    {
        private readonly IReadOnlyList<SeasonalSetDto> _sets = new StarterListHelper().GetSeasonalSets();

        [Test]
        public void GetSeasonalSets_Birds_AreKnownAndSafeToLookFor()
        {
            var safe = new StarterListHelper().GetSpecies().Where(species => !species.Sensitive).Select(species => species.Code).ToHashSet();

            Assert.That(_sets.SelectMany(set => set.Birds).Except(safe), Is.Empty);
            Assert.That(_sets.Select(set => set.Birds), Has.All.Unique);
        }

        [Test]
        public void GetSeasonalSets_Months_FollowOnFromEachOther()
        {
            Assert.That(_sets.Select(set => set.Months.Count), Has.All.InRange(2, 6));
            Assert.That(_sets.SelectMany(set => set.Months.Zip(set.Months.Skip(1))).Where(pair => pair.Second != (pair.First % 12) + 1), Is.Empty);
        }

        [Test]
        public void GetSeasonalSets_Codes_AreUnique()
        {
            Assert.That(_sets, Is.Not.Empty);
            Assert.That(_sets.Select(set => set.Code), Is.Unique);
        }
    }
}
