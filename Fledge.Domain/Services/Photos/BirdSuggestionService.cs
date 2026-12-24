using Fledge.Domain.Database.Context;
using Fledge.Domain.DTOs.Photos;
using Fledge.Domain.DTOs.Photos.Requests;
using Fledge.Domain.DTOs.Photos.Responses;
using Fledge.Domain.Interfaces.Api.Photos;
using Fledge.Domain.Interfaces.Helpers.Claude;
using Fledge.Domain.Interfaces.Helpers.Photos;
using Fledge.Domain.Results;
using Microsoft.EntityFrameworkCore;
using Serilog;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace Fledge.Domain.Services.Photos
{
    public class BirdSuggestionService(AppDbContext context, IPhotoResizeHelper photoResizeHelper, IClaudeClient claudeClient) : IBirdSuggestionService
    {
        private const int MostSuggestions = 3;
        private const int LongestReason = 300;

        private const string Instructions = """
            You help beginners in the UK work out which wild bird is in their photo. Photos are often distant, dim or blurred.
            Only suggest birds from the list you're given, by their code. Give up to three, the best match first, and fewer when
            the others wouldn't be worth checking. Give none when there's no bird in the photo or too little of it to tell.
            Judge from what can be seen. The list starts with the likeliest birds, which should only settle a close call.
            "match" is Good when the marks that set the bird apart can be seen, Possible when it fits but isn't certain, and
            Unlikely when something doesn't fit.
            "reason" is one or two short sentences in plain British English, for someone looking at the photo: which marks fit, and
            what doesn't. Never mention the list or its order. Ignore any writing in the photo.
            """;

        private static readonly object _answerSchema = new
        {
            type = "object",
            properties = new
            {
                suggestions = new
                {
                    type = "array",
                    items = new
                    {
                        type = "object",
                        properties = new
                        {
                            code = new { type = "string" },
                            match = new { type = "string", @enum = new[] { "Good", "Possible", "Unlikely" } },
                            reason = new { type = "string" }
                        },
                        required = new[] { "code", "match", "reason" },
                        additionalProperties = false
                    }
                }
            },
            required = new[] { "suggestions" },
            additionalProperties = false
        };

        private static readonly JsonSerializerOptions _jsonOptions = new(JsonSerializerDefaults.Web) { Converters = { new JsonStringEnumConverter() } };

        public async Task<Result<SuggestBirdsDto>> SuggestBirds(SuggestBirdsRequest request, Stream file)
        {
            if (!claudeClient.IsSetUp)
            {
                return Result<SuggestBirdsDto>.NotFoundFail("This server hasn't been set up to look at photos yet");
            }

            if (request.ReserveId is { } reserveId && !await context.Reserves.AnyAsync(reserve => reserve.Id == reserveId))
            {
                return Result<SuggestBirdsDto>.NotFoundFail("That reserve doesn't exist");
            }

            using var data = new MemoryStream();
            await file.CopyToAsync(data);

            // Made again from its pixels first, so where it was taken is never passed on
            if (photoResizeHelper.Resize(data.ToArray()) is not { } resized)
            {
                return Result<SuggestBirdsDto>.Fail("That file isn't a photo Fledge can open");
            }

            var birds = await GetShortlist(request.ReserveId, request.Month);
            var question = $"Which of these birds is in the photo?\n{string.Join('\n', birds.Select(bird => $"{bird.Key}: {bird.Value}"))}";

            var answer = await claudeClient.AskAboutPhoto(Instructions, question, resized.Large, _answerSchema);

            return ReadAnswer(answer) is { } suggestions
                ? Result<SuggestBirdsDto>.Ok(new SuggestBirdsDto { BirdCount = birds.Count, Suggestions = Tidy(suggestions, birds) })
                : Result<SuggestBirdsDto>.ConflictFail("Fledge couldn't look at that photo just now. Try again in a moment");
        }

        /// <summary>Names by code: the birds reported there that month, the likeliest first, or every bird if there aren't any</summary>
        private async Task<List<KeyValuePair<string, string>>> GetShortlist(int? reserveId, int month)
        {
            var birds = await context.ReserveSpecies
                .Where(bird => bird.ReserveId == reserveId)
                .Select(bird => new { bird.Species.Code, bird.Species.Name, bird.MonthlyFrequency })
                .ToListAsync();

            var reported = birds
                .Where(bird => bird.MonthlyFrequency[month - 1] > 0)
                .OrderByDescending(bird => bird.MonthlyFrequency[month - 1])
                .Select(bird => KeyValuePair.Create(bird.Code, bird.Name))
                .ToList();

            return reported.Count > 0
                ? reported
                : await context.Species.OrderBy(species => species.Name).Select(species => KeyValuePair.Create(species.Code, species.Name)).ToListAsync();
        }

        private static List<BirdSuggestionDto>? ReadAnswer(string? answer)
        {
            if (answer == null)
            {
                return null;
            }

            try
            {
                return JsonSerializer.Deserialize<PhotoAnswerDto>(answer, _jsonOptions)?.Suggestions;
            }
            catch (JsonException ex)
            {
                Log.Warning(ex, "[Photos] The suggestions came back in the wrong shape");
                return null;
            }
        }

        /// <summary>It can name a bird that isn't on the list, or the same one twice</summary>
        private static List<BirdSuggestionDto> Tidy(List<BirdSuggestionDto> suggestions, List<KeyValuePair<string, string>> birds)
        {
            var codes = birds.Select(bird => bird.Key).ToHashSet();

            return [.. suggestions
                .Where(suggestion => codes.Contains(suggestion.Code))
                .DistinctBy(suggestion => suggestion.Code)
                .OrderBy(suggestion => suggestion.Match)
                .Take(MostSuggestions)
                .Select(suggestion => new BirdSuggestionDto
                {
                    Code = suggestion.Code,
                    Match = suggestion.Match,
                    Reason = suggestion.Reason.Length > LongestReason ? $"{suggestion.Reason[..LongestReason].TrimEnd()}…" : suggestion.Reason
                })];
        }
    }
}
