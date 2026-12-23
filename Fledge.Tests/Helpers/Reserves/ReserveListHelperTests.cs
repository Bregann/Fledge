using Fledge.Domain.DTOs.Reserves;
using Fledge.Domain.Helpers.Reserves;

namespace Fledge.Tests.Helpers.Reserves
{
    /// <summary>Checks the list itself, which is edited by hand</summary>
    [TestFixture]
    public class ReserveListHelperTests
    {
        private readonly IReadOnlyList<ListedReserveDto> _reserves = new ReserveListHelper().GetListedReserves();

        [Test]
        public void GetListedReserves_EveryReserve_HasEveryDetail()
        {
            Assert.That(_reserves, Is.Not.Empty);
            Assert.That(_reserves.Where(reserve => reserve.Name.Trim() == "" || reserve.County.Trim() == "" || reserve.Operator.Trim() == "").Select(reserve => reserve.Osm), Is.Empty);
            Assert.That(_reserves.Select(reserve => reserve.Osm), Has.All.Match("^(way|relation)/[0-9]+$"));
        }

        [Test]
        public void GetListedReserves_NamesAndReferences_AppearOnce()
        {
            Assert.That(_reserves.Select(reserve => reserve.Osm), Is.Unique);
            Assert.That(_reserves.Select(reserve => reserve.Name), Is.Unique);
        }
    }
}
