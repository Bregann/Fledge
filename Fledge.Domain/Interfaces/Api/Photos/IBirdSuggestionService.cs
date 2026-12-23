using Fledge.Domain.DTOs.Photos.Requests;
using Fledge.Domain.DTOs.Photos.Responses;
using Fledge.Domain.Results;

namespace Fledge.Domain.Interfaces.Api.Photos
{
    public interface IBirdSuggestionService
    {
        /// <summary>Which of the birds found at the reserve that month could be in the photo. The photo isn't kept</summary>
        Task<Result<SuggestBirdsDto>> SuggestBirds(SuggestBirdsRequest request, Stream file);
    }
}
