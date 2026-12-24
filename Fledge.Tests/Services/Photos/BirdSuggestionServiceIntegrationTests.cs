using Fledge.Domain.Database.Models;
using Fledge.Domain.DTOs.Photos.Requests;
using Fledge.Domain.DTOs.Photos.Responses;
using Fledge.Domain.Enums;
using Fledge.Domain.Helpers.Photos;
using Fledge.Domain.Interfaces.Helpers.Claude;
using Fledge.Domain.Results;
using Fledge.Domain.Services.Photos;
using Fledge.Tests.Infrastructure;
using Moq;
using System.Text;

namespace Fledge.Tests.Services.Photos
{
    [TestFixture]
    public class BirdSuggestionServiceIntegrationTests : DatabaseIntegrationTestBase
    {
        private const int December = 12;
        private const string NoSuggestions = """{ "suggestions": [] }""";

        private Reserve _reserve = null!;
        private Mock<IClaudeClient> _claudeClient = null!;
        private string _question = "";
        private byte[] _photo = [];

        protected override async Task CustomSetUp()
        {
            _reserve = await TestDatabaseSeedHelper.SeedReserve(DbContext);
            await SeedBird("robin", "Robin", 40);
            await SeedBird("wigeon", "Wigeon", 90);
            await SeedBird("teal", "Teal", 70);
            await SeedBird("swift", "Swift", 0);
            await TestDatabaseSeedHelper.SeedSpecies(DbContext, "puffin", "Puffin");

            _claudeClient = new Mock<IClaudeClient>();
            _claudeClient.Setup(client => client.IsSetUp).Returns(true);
        }

        [Test]
        public async Task SuggestBirds_Answer_ReturnsSuggestionsBestFirst()
        {
            SetAnswer("""
                { "suggestions": [{ "code": "teal", "match": "Unlikely", "reason": "Too big" }, { "code": "wigeon", "match": "Good", "reason": "Cream forehead" }] }
                """);

            var result = await SuggestBirds();

            using (Assert.EnterMultipleScope())
            {
                Assert.That(result.Success, Is.True);
                Assert.That(result.Value.BirdCount, Is.EqualTo(3));
                Assert.That(result.Value.Suggestions.Select(suggestion => suggestion.Code), Is.EqualTo(new[] { "wigeon", "teal" }));
                Assert.That(result.Value.Suggestions[0].Match, Is.EqualTo(BirdMatch.Good));
                Assert.That(result.Value.Suggestions[0].Reason, Is.EqualTo("Cream forehead"));
            }
        }

        [Test]
        public async Task SuggestBirds_Question_ListsTheMonthsBirdsLikeliestFirst()
        {
            SetAnswer(NoSuggestions);

            await SuggestBirds();

            Assert.That(_question, Does.EndWith("wigeon: Wigeon\nteal: Teal\nrobin: Robin"));
        }

        [Test]
        public async Task SuggestBirds_ReserveWithNoList_AsksAboutEveryBird()
        {
            var bare = await TestDatabaseSeedHelper.SeedReserve(DbContext, "Bare Marsh", "way/2");
            SetAnswer(NoSuggestions);

            var result = await SuggestBirds(bare.Id);

            Assert.That(result.Value.BirdCount, Is.EqualTo(5));
        }

        [Test]
        public async Task SuggestBirds_NoReserve_AsksAboutEveryBird()
        {
            SetAnswer(NoSuggestions);

            var result = await Send(new SuggestBirdsRequest { Month = December });

            Assert.That(result.Value.BirdCount, Is.EqualTo(5));
        }

        [Test]
        public async Task SuggestBirds_Photo_IsSentWithoutItsDetails()
        {
            SetAnswer(NoSuggestions);

            await SuggestBirds(_reserve.Id, PhotoTestData.CreateJpegWithExif("somewhere secret"));

            Assert.That(Encoding.Latin1.GetString(_photo), Is.Not.Empty.And.Not.Contain("somewhere secret"));
        }

        [Test]
        public async Task SuggestBirds_BirdsNotOnTheListOrTwice_AreLeftOut()
        {
            SetAnswer("""
                { "suggestions": [{ "code": "puffin", "match": "Good", "reason": "a" }, { "code": "teal", "match": "Good", "reason": "b" },
                 { "code": "teal", "match": "Possible", "reason": "c" }, { "code": "swift", "match": "Possible", "reason": "d" }] }
                """);

            var result = await SuggestBirds();

            Assert.That(result.Value.Suggestions.Select(suggestion => suggestion.Reason), Is.EqualTo(new[] { "b" }));
        }

        [TestCase(null)]
        [TestCase("not json")]
        [TestCase("{}")]
        [TestCase("""{ "suggestions": [{ "code": "teal" }] }""")]
        public async Task SuggestBirds_NoUsefulAnswer_SaysToTryAgain(string? answer)
        {
            SetAnswer(answer);

            var result = await SuggestBirds();

            Assert.That(result.ErrorType, Is.EqualTo(ResultErrorType.Conflict));
        }

        [Test]
        public async Task SuggestBirds_NotSetUp_ReturnsNotFoundWithoutAsking()
        {
            _claudeClient.Setup(client => client.IsSetUp).Returns(false);

            var result = await SuggestBirds();

            Assert.That(result.ErrorType, Is.EqualTo(ResultErrorType.NotFound));
            VerifyNeverAsked();
        }

        [Test]
        public async Task SuggestBirds_UnknownReserve_ReturnsNotFound()
        {
            var result = await SuggestBirds(9999);

            Assert.That(result.ErrorType, Is.EqualTo(ResultErrorType.NotFound));
            VerifyNeverAsked();
        }

        [Test]
        public async Task SuggestBirds_NotAPhoto_FailsWithoutAsking()
        {
            var result = await SuggestBirds(_reserve.Id, [1, 2, 3]);

            Assert.That(result.ErrorType, Is.EqualTo(ResultErrorType.BadRequest));
            VerifyNeverAsked();
        }

        private void SetAnswer(string? answer)
        {
            _claudeClient.Setup(client => client.AskAboutPhoto(It.IsAny<string>(), It.IsAny<string>(), It.IsAny<byte[]>(), It.IsAny<object>()))
                .Callback((string _, string question, byte[] photo, object _) => (_question, _photo) = (question, photo))
                .ReturnsAsync(answer);
        }

        private void VerifyNeverAsked()
        {
            _claudeClient.Verify(client => client.AskAboutPhoto(It.IsAny<string>(), It.IsAny<string>(), It.IsAny<byte[]>(), It.IsAny<object>()), Times.Never);
        }

        private Task<Result<SuggestBirdsDto>> SuggestBirds(int? reserveId = null, byte[]? photo = null)
        {
            return Send(new SuggestBirdsRequest { ReserveId = reserveId ?? _reserve.Id, Month = December }, photo);
        }

        private Task<Result<SuggestBirdsDto>> Send(SuggestBirdsRequest request, byte[]? photo = null)
        {
            var service = new BirdSuggestionService(DbContext, new PhotoResizeHelper(), _claudeClient.Object);
            return service.SuggestBirds(request, new MemoryStream(photo ?? PhotoTestData.CreateJpeg()));
        }

        private async Task SeedBird(string code, string name, int frequency)
        {
            var species = await TestDatabaseSeedHelper.SeedSpecies(DbContext, code, name);
            await TestDatabaseSeedHelper.SeedReserveSpecies(DbContext, _reserve.Id, species.Id, frequency: frequency);
        }
    }
}
