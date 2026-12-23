using Fledge.Domain.DTOs.OpenStreetMap;
using Fledge.Domain.Helpers.OpenStreetMap;
using Fledge.Tests.Infrastructure;
using NetTopologySuite.Geometries;

namespace Fledge.Tests.Helpers.OpenStreetMap
{
    [TestFixture]
    public class OsmGeometryHelperTests
    {
        private readonly OsmGeometryHelper _helper = new();

        [Test]
        public void GetBoundary_ClosedWay_ReturnsItsArea()
        {
            var boundary = _helper.GetBoundary(OsmTestData.CreateSquareWay(size: 0.01));

            using (Assert.EnterMultipleScope())
            {
                Assert.That(boundary!.NumGeometries, Is.EqualTo(1));
                Assert.That(boundary.Area, Is.EqualTo(0.0001).Within(1e-9));
                Assert.That(boundary.SRID, Is.EqualTo(4326));
            }
        }

        [Test]
        public void GetBoundary_OutlineSplitAcrossWays_JoinsThem()
        {
            // The second half runs the other way round, as they often do
            var relation = OsmTestData.CreateRelation(1,
                OsmTestData.CreateMember("outer", OsmTestData.CreateLine((0, 52), (0.01, 52), (0.01, 52.01))),
                OsmTestData.CreateMember("outer", OsmTestData.CreateLine((0, 52), (0, 52.01), (0.01, 52.01))));

            Assert.That(_helper.GetBoundary(relation)!.Area, Is.EqualTo(0.0001).Within(1e-9));
        }

        [Test]
        public void GetBoundary_SeparateAreasAndAHole_KeepsBothAreasAndCutsTheHole()
        {
            var relation = OsmTestData.CreateRelation(1,
                OsmTestData.CreateMember("outer", OsmTestData.CreateSquare(0, 52, 0.01)),
                OsmTestData.CreateMember("outer", OsmTestData.CreateSquare(0.05, 52, 0.01)),
                OsmTestData.CreateMember("inner", OsmTestData.CreateSquare(0.004, 52.004, 0.002)));

            var boundary = _helper.GetBoundary(relation)!;

            using (Assert.EnterMultipleScope())
            {
                Assert.That(boundary.NumGeometries, Is.EqualTo(2));
                Assert.That(boundary.Geometries.Cast<Polygon>().Sum(polygon => polygon.NumInteriorRings), Is.EqualTo(1));
                Assert.That(boundary.Area, Is.EqualTo(0.000196).Within(1e-9));
            }
        }

        [Test]
        public void GetBoundary_BlankRole_CountsAsOuter()
        {
            var relation = OsmTestData.CreateRelation(1, OsmTestData.CreateMember("", OsmTestData.CreateSquare(0, 52, 0.01)));

            Assert.That(_helper.GetBoundary(relation), Is.Not.Null);
        }

        [Test]
        public void GetBoundary_OpenLine_ReturnsNull()
        {
            var way = new OsmElementDto { Type = "way", Id = 1, Geometry = OsmTestData.CreateLine((0, 52), (0.01, 52), (0.01, 52.01)) };

            Assert.That(_helper.GetBoundary(way), Is.Null);
        }

        [Test]
        public void GetBoundary_NoShape_ReturnsNull()
        {
            Assert.That(_helper.GetBoundary(OsmTestData.CreateRelation(1)), Is.Null);
        }

        [Test]
        public void GetAreaHectares_SquareAtUkLatitude_AllowsForTheShorterDegreeOfLongitude()
        {
            // 0.01 degrees is about 1,112 m north to south and 685 m east to west at 52 north
            var boundary = _helper.GetBoundary(OsmTestData.CreateSquareWay(latitude: 52, size: 0.01))!;

            Assert.That(_helper.GetAreaHectares(boundary), Is.EqualTo(76.1).Within(0.5));
        }
    }
}
