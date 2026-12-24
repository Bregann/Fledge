using Fledge.Domain.Database.Models;
using Fledge.Domain.DTOs.Birds;
using Fledge.Domain.Helpers.Birds;
using Fledge.Tests.Infrastructure;

namespace Fledge.Tests.Helpers.Birds
{
    [TestFixture]
    public class BirdListHelperTests
    {
        [Test]
        public void CreateBirdList_Counts_AreComparedWithTheMonthsTopBird()
        {
            var counts = CreateYear(new() { ["key-robin"] = 97, ["key-wren"] = 50 });

            var birds = CreateBirdList(counts, BirdTestData.CreateSpecies("robin"), BirdTestData.CreateSpecies("wren"));

            using (Assert.EnterMultipleScope())
            {
                Assert.That(birds.Select(bird => bird.SpeciesCode), Is.EqualTo(new[] { "robin", "wren" }));
                Assert.That(birds[0].MonthlyFrequency, Is.EqualTo(Enumerable.Repeat(97, 12)));
                Assert.That(birds[1].MonthlyFrequency, Is.EqualTo(Enumerable.Repeat(50, 12)));
            }
        }

        [Test]
        public void CreateBirdList_EachMonth_HasItsOwnTopBird()
        {
            var counts = CreateYear(new() { ["key-robin"] = 97 });
            counts[4] = new() { ["key-robin"] = 10, ["key-swift"] = 197 };

            var birds = CreateBirdList(counts, BirdTestData.CreateSpecies("robin"), BirdTestData.CreateSpecies("swift"));
            var robin = birds.Single(bird => bird.SpeciesCode == "robin");
            var swift = birds.Single(bird => bird.SpeciesCode == "swift");

            using (Assert.EnterMultipleScope())
            {
                Assert.That(robin.MonthlyFrequency[3], Is.EqualTo(97));
                Assert.That(robin.MonthlyFrequency[4], Is.EqualTo(5));
                Assert.That(swift.MonthlyFrequency[3], Is.Zero);
                Assert.That(swift.MonthlyFrequency[4], Is.EqualTo(99));
            }
        }

        [Test]
        public void CreateBirdList_OneRecordInAMonth_IsNotLikely()
        {
            var birds = CreateBirdList(CreateYear(new() { ["key-robin"] = 1 }), BirdTestData.CreateSpecies("robin"));

            Assert.That(birds[0].MonthlyFrequency, Has.All.EqualTo(25));
        }

        [Test]
        public void CreateBirdList_BirdWithAGenusKey_AddsTheGenusRecords()
        {
            var plover = BirdTestData.CreateSpecies("plover");
            plover.GbifGenusKey = "key-genus";

            var birds = CreateBirdList(CreateYear(new() { ["key-plover"] = 7, ["key-genus"] = 90 }), plover);

            Assert.That(birds.Single().MonthlyFrequency, Has.All.EqualTo(97));
        }

        [Test]
        public void CreateBirdList_RareBird_IsNeverRoundedDownToNothing()
        {
            var counts = CreateYear(new() { ["key-robin"] = 5000, ["key-smew"] = 1 });

            var birds = CreateBirdList(counts, BirdTestData.CreateSpecies("robin"), BirdTestData.CreateSpecies("smew"));

            Assert.That(birds[1].MonthlyFrequency, Has.All.EqualTo(1));
        }

        [Test]
        public void CreateBirdList_Regulars_MakeUpNinetyPercentOfRecords()
        {
            var counts = CreateYear(new() { ["key-robin"] = 60, ["key-wren"] = 31, ["key-smew"] = 9 });

            var birds = CreateBirdList(counts, BirdTestData.CreateSpecies("robin"), BirdTestData.CreateSpecies("wren"), BirdTestData.CreateSpecies("smew"));

            Assert.That(birds.Where(bird => bird.IsRegular).Select(bird => bird.SpeciesCode), Is.EqualTo(new[] { "robin", "wren" }));
        }

        [Test]
        public void CreateBirdList_BirdsWithoutRecordsOrNotOnTheList_AreLeftOut()
        {
            var counts = CreateYear(new() { ["key-robin"] = 10, ["key-albatross"] = 500 });

            var birds = CreateBirdList(counts, BirdTestData.CreateSpecies("robin"), BirdTestData.CreateSpecies("wren"));

            Assert.That(birds.Select(bird => bird.SpeciesCode), Is.EqualTo(new[] { "robin" }));
            Assert.That(birds[0].MonthlyFrequency[0], Is.EqualTo(77), "The albatross shouldn't count as the month's top bird");
        }

        [Test]
        public void CreateBirdList_SensitiveBird_HasNothingFromMarchToAugust()
        {
            var birds = CreateBirdList(CreateYear(new() { ["key-harrier"] = 97 }), BirdTestData.CreateSpecies("harrier", sensitive: true));

            Assert.That(birds[0].MonthlyFrequency, Is.EqualTo(new[] { 97, 97, 0, 0, 0, 0, 0, 0, 97, 97, 97, 97 }));
        }

        [Test]
        public void CreateBirdList_SensitiveBirdOnlyRecordedWhileBreeding_IsLeftOut()
        {
            var counts = CreateYear([]);
            counts[5] = new() { ["key-harrier"] = 97 };

            Assert.That(CreateBirdList(counts, BirdTestData.CreateSpecies("harrier", sensitive: true)), Is.Empty);
        }

        [Test]
        public void CreateBirdList_NoRecords_IsEmpty()
        {
            Assert.That(CreateBirdList(CreateYear([]), BirdTestData.CreateSpecies("robin")), Is.Empty);
        }

        private static List<BirdListEntryDto> CreateBirdList(List<Dictionary<string, int>> monthlyCounts, params Species[] species)
        {
            return new BirdListHelper().CreateBirdList(species, monthlyCounts);
        }

        /// <summary>The same counts for all twelve months, to change one at a time</summary>
        private static List<Dictionary<string, int>> CreateYear(Dictionary<string, int> counts)
        {
            return [.. Enumerable.Range(0, 12).Select(_ => new Dictionary<string, int>(counts))];
        }
    }
}
