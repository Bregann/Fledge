using Fledge.Domain.Helpers.OpenStreetMap;
using Fledge.Domain.Helpers.Reserves;
using NetTopologySuite.Geometries;

namespace Fledge.Tests.Helpers.Reserves
{
    [TestFixture]
    public class ReserveShapeHelperTests
    {
        private readonly ReserveShapeHelper _helper = new(new OsmGeometryHelper());

        [Test]
        public void GetCoordinates_TwoPiecesOneWithAHole_PutsTheOutlineFirst()
        {
            // Arrange
            var withHole = new Polygon(CreateSquare(0, 50, 1), [CreateSquare(0.25, 50.25, 0.5)]);
            var other = new Polygon(CreateSquare(2, 50.1234567, 1));

            // Act
            var pieces = _helper.GetCoordinates(new MultiPolygon([withHole, other]));

            // Assert
            using (Assert.EnterMultipleScope())
            {
                Assert.That(pieces.Select(rings => rings.Length), Is.EqualTo(new[] { 2, 1 }));
                Assert.That(pieces[0][0][0], Is.EqualTo(new[] { 0.0, 50.0 }));
                Assert.That(pieces[0][1][0], Is.EqualTo(new[] { 0.25, 50.25 }));
                Assert.That(pieces[1][0][0], Is.EqualTo(new[] { 2.0, 50.123457 }));
            }
        }

        private static LinearRing CreateSquare(double left, double bottom, double size)
        {
            return new LinearRing([
                new(left, bottom), new(left + size, bottom), new(left + size, bottom + size), new(left, bottom + size), new(left, bottom)
            ]);
        }
    }
}
