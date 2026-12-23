using Fledge.Domain.DTOs.Sounds.Responses;
using Fledge.Domain.Helpers.Birds;
using Fledge.Domain.Helpers.Sounds;
using Fledge.Domain.Results;
using System.Text.Json;

namespace Fledge.Tests.Helpers.Sounds
{
    [TestFixture]
    public class SoundModelHelperTests
    {
        private string _path = null!;
        private SoundModelDto _model = null!;
        private SoundModelHelper _soundModelHelper = null!;

        [SetUp]
        public void SetUp()
        {
            _path = Path.Combine(Path.GetTempPath(), $"{Guid.NewGuid()}.onnx");
            _soundModelHelper = new SoundModelHelper(_path);

            using var stream = typeof(SoundModelHelper).Assembly.GetManifestResourceStream("Fledge.Domain.Data.soundModel.json")!;
            _model = JsonSerializer.Deserialize<SoundModelDto>(stream, JsonSerializerOptions.Web)!;
        }

        [TearDown]
        public void TearDown()
        {
            File.Delete(_path);
        }

        [Test]
        public void GetSoundModel_FileIsThere_KnowsNearlyEveryBird()
        {
            CreateFile(_model.Size);

            var result = _soundModelHelper.GetSoundModel();

            // The model was never taught Balearic shearwater, which says nothing at sea anyway
            var species = new SpeciesListHelper().GetListedSpecies().Select(species => species.Code);

            using (Assert.EnterMultipleScope())
            {
                Assert.That(result.Success, Is.True);
                Assert.That(result.Value.Birds.Keys.Append("balearic-shearwater"), Is.EquivalentTo(species));
                Assert.That(result.Value.Birds.Values, Is.Unique);
                Assert.That(result.Value.Birds.Values, Has.All.InRange(0, 10238));
            }
        }

        [Test]
        public void GetSoundModel_NoFile_ReturnsNotFound()
        {
            var result = _soundModelHelper.GetSoundModel();

            Assert.That(result.ErrorType, Is.EqualTo(ResultErrorType.NotFound));
        }

        [Test]
        public void GetSoundModel_HalfTheFile_ReturnsNotFound()
        {
            CreateFile(_model.Size / 2);

            var result = _soundModelHelper.GetSoundModel();

            Assert.That(result.ErrorType, Is.EqualTo(ResultErrorType.NotFound));
        }

        [Test]
        public void Open_ThisVersion_ReturnsTheFile()
        {
            CreateFile(_model.Size);

            using var stream = _soundModelHelper.Open(_model.Version);

            Assert.That(stream!.Length, Is.EqualTo(_model.Size));
        }

        [Test]
        public void Open_AnotherVersion_ReturnsNull()
        {
            CreateFile(_model.Size);

            Assert.That(_soundModelHelper.Open("older"), Is.Null);
        }

        /// <summary>The right size with nothing in it, which takes no room on the disk</summary>
        private void CreateFile(long size)
        {
            using var file = File.Create(_path);
            file.SetLength(size);
        }
    }
}
