using Fledge.Domain.Helpers.Database;
using Fledge.Tests.Infrastructure;

namespace Fledge.Tests.Helpers.Database
{
    [TestFixture]
    public class DatabaseLockHelperTests : DatabaseIntegrationTestBase
    {
        [Test]
        public async Task TryRunAlone_WhileAnotherIsRunning_ShouldLeaveItOut()
        {
            // Arrange
            await using var otherContext = CreateDbContext();
            var other = new DatabaseLockHelper(otherContext);
            var ranSecond = false;
            var ranDifferent = false;
            var secondResult = true;

            // Act
            var firstResult = await new DatabaseLockHelper(DbContext).TryRunAlone("import", async () =>
            {
                secondResult = await other.TryRunAlone("import", () => Task.FromResult(ranSecond = true));
                await other.TryRunAlone("something-else", () => Task.FromResult(ranDifferent = true));
            });

            // Assert
            using (Assert.EnterMultipleScope())
            {
                Assert.That(firstResult, Is.True);
                Assert.That(secondResult, Is.False);
                Assert.That(ranSecond, Is.False);
                Assert.That(ranDifferent, Is.True);
            }
        }

        [Test]
        public async Task TryRunAlone_AfterTheLastOneFailed_ShouldRun()
        {
            // Arrange
            await using var otherContext = CreateDbContext();
            await Assert.ThrowsAsync<InvalidOperationException>(() =>
                new DatabaseLockHelper(DbContext).TryRunAlone("import", () => throw new InvalidOperationException()));

            // Act
            var result = await new DatabaseLockHelper(otherContext).TryRunAlone("import", () => Task.CompletedTask);

            // Assert
            Assert.That(result, Is.True);
        }
    }
}
