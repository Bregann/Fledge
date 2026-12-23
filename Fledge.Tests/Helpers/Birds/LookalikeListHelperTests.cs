using Fledge.Domain.DTOs.Birds;
using Fledge.Domain.Helpers.Birds;

namespace Fledge.Tests.Helpers.Birds
{
    /// <summary>Checks the list itself, which is edited by hand</summary>
    [TestFixture]
    public class LookalikeListHelperTests
    {
        private readonly IReadOnlyList<ListedLookalikesDto> _lookalikes = new LookalikeListHelper().GetListedLookalikes();

        [Test]
        public void GetListedLookalikes_Pairs_AreTwoKnownBirdsAndAppearOnce()
        {
            var codes = new SpeciesListHelper().GetListedSpecies().Select(species => species.Code).ToHashSet();

            Assert.That(_lookalikes, Is.Not.Empty);
            Assert.That(_lookalikes.Where(pair => !codes.Contains(pair.First) || !codes.Contains(pair.Second) || pair.First == pair.Second), Is.Empty);
            Assert.That(_lookalikes.Select(pair => string.Join("+", new[] { pair.First, pair.Second }.Order())), Is.Unique);
        }

        [Test]
        public void GetListedLookalikes_Checks_AreRealDifferences()
        {
            Assert.That(_lookalikes.Select(pair => pair.Checks.Count), Has.All.InRange(2, 5));
            Assert.That(_lookalikes.SelectMany(pair => pair.Checks).Where(check => check.First == check.Second || check.What == ""), Is.Empty);
        }
    }
}
