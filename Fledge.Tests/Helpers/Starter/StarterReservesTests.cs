using Fledge.Domain.DTOs.Reserves;
using Fledge.Domain.Helpers.Starter;

namespace Fledge.Tests.Helpers.Starter
{
    /// <summary>Checks the list itself, which is edited by hand</summary>
    [TestFixture]
    public class StarterReservesTests
    {
        private readonly IReadOnlyList<ListedReserveDto> _reserves = new StarterListHelper().GetReserves();

        [Test]
        public void GetReserves_Text_IsThereAndFitsItsPlace()
        {
            Assert.That(_reserves, Is.Not.Empty);
            Assert.That(_reserves.Select(reserve => reserve.Name.Trim().Length), Has.All.InRange(1, 100));
            Assert.That(_reserves.Select(reserve => reserve.County.Trim().Length), Has.All.InRange(1, 60));
            Assert.That(_reserves.Where(reserve => reserve.Operator?.Trim() == "").Select(reserve => reserve.Name), Is.Empty);
        }

        [Test]
        public void GetReserves_Places_AreAnOutlineOrACircleInTheUk()
        {
            var circles = _reserves.Where(reserve => reserve.Osm == null).ToList();

            using (Assert.EnterMultipleScope())
            {
                Assert.That(_reserves.Select(reserve => reserve.Osm).OfType<string>(), Has.All.Match("^(way|relation)/[0-9]+$"));
                Assert.That(circles.Select(reserve => reserve.Latitude), Has.All.InRange(49.8, 60.9));
                Assert.That(circles.Select(reserve => reserve.Longitude), Has.All.InRange(-8.7, 1.8));
                Assert.That(circles.Select(reserve => reserve.RadiusKm), Has.All.InRange(0.1, 5));
                Assert.That(_reserves.Where(reserve => reserve.Osm != null && (reserve.Latitude ?? reserve.Longitude ?? reserve.RadiusKm) != null), Is.Empty);
            }
        }

        [Test]
        public void GetReserves_NamesAndReferences_AppearOnce()
        {
            Assert.That(_reserves.Select(reserve => reserve.Osm).OfType<string>(), Is.Unique);
            Assert.That(_reserves.Select(reserve => reserve.Name), Is.Unique);
        }
    }
}
