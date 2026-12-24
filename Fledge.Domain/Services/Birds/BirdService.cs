using Fledge.Domain.Database.Context;
using Fledge.Domain.DTOs.Birds;
using Fledge.Domain.DTOs.Birds.Responses;
using Fledge.Domain.Interfaces.Api.Birds;
using Fledge.Domain.Results;
using Hangfire;
using Microsoft.EntityFrameworkCore;

namespace Fledge.Domain.Services.Birds
{
    public class BirdService(AppDbContext context, IBackgroundJobClient backgroundJobClient) : IBirdService
    {
        /// <summary>By then the last try has either worked or been given up on</summary>
        private const int AskAgainAfterMinutes = 10;

        public async Task<Result<GetReserveBirdsDto>> GetReserveBirds(int reserveId)
        {
            var reserve = await context.Reserves
                .Where(reserve => reserve.Id == reserveId)
                .Select(reserve => new { reserve.BirdsImportedAt, reserve.BirdsIncludeSurroundings })
                .FirstOrDefaultAsync();

            if (reserve == null)
            {
                return Result<GetReserveBirdsDto>.NotFoundFail("That reserve doesn't exist");
            }

            if (reserve.BirdsImportedAt == null)
            {
                await RequestBirdList(reserveId);
                return Result<GetReserveBirdsDto>.Ok(new GetReserveBirdsDto { IsReady = false, IncludesSurroundings = false, Birds = [] });
            }

            var birds = await context.ReserveSpecies
                .Where(bird => bird.ReserveId == reserveId)
                .OrderBy(bird => bird.Species.Name)
                .Select(bird => new ReserveBirdDto
                {
                    Code = bird.Species.Code,
                    Name = bird.Species.Name,
                    Tip = bird.Species.Tip,
                    IsRegular = bird.IsRegular,
                    MonthlyFrequency = bird.MonthlyFrequency
                })
                .ToListAsync();

            return Result<GetReserveBirdsDto>.Ok(new GetReserveBirdsDto
            {
                IsReady = true,
                IncludesSurroundings = reserve.BirdsIncludeSurroundings,
                Birds = birds
            });
        }

        public async Task<GetBirdsDto> GetBirds()
        {
            var birds = await context.Species
                .OrderBy(species => species.Name)
                .Select(species => new BirdDto
                {
                    Code = species.Code,
                    Name = species.Name,
                    ScientificName = species.ScientificName,
                    Tip = species.Tip,
                    Description = species.Description,
                    Sound = species.Sound,
                    IsSensitive = species.IsSensitive,
                    Sizes = species.Sizes,
                    Colours = species.Colours,
                    Places = species.Places,
                    Actions = species.Actions
                })
                .ToListAsync();

            var lookalikes = await context.Lookalikes
                .OrderBy(pair => pair.Id)
                .Select(pair => new ListedLookalikesDto
                {
                    First = pair.First.Code,
                    Second = pair.Second.Code,
                    Note = pair.Note,
                    Checks = pair.Checks
                        .OrderBy(check => check.Position)
                        .Select(check => new LookalikeCheckDto { What = check.What, First = check.First, Second = check.Second })
                        .ToList()
                })
                .ToListAsync();

            var sets = await context.SeasonalSets
                .OrderBy(set => set.Id)
                .Select(set => new SeasonalSetDto
                {
                    Code = set.Code,
                    Name = set.Name,
                    Hint = set.Hint,
                    Months = set.Months,
                    Birds = set.Species.OrderBy(bird => bird.Position).Select(bird => bird.Species.Code).ToList()
                })
                .ToListAsync();

            return new GetBirdsDto { Birds = birds, Lookalikes = lookalikes, Sets = sets };
        }

        public async Task<GetBirdDatasetsDto> GetBirdDatasets()
        {
            var datasets = await context.BirdDatasets
                .OrderBy(dataset => dataset.Title)
                .Select(dataset => new BirdDatasetDto { Title = dataset.Title, Url = $"https://www.gbif.org/dataset/{dataset.Key}" })
                .ToListAsync();

            return new GetBirdDatasetsDto { Datasets = datasets };
        }

        /// <summary>The app keeps asking until the list is ready, so only the first of those starts a job</summary>
        private async Task RequestBirdList(int reserveId)
        {
            var askAgainDate = DateTime.UtcNow.AddMinutes(-AskAgainAfterMinutes);
            var updated = await context.Reserves
                .Where(reserve => reserve.Id == reserveId && (reserve.BirdsRequestedAt == null || reserve.BirdsRequestedAt < askAgainDate))
                .ExecuteUpdateAsync(update => update.SetProperty(reserve => reserve.BirdsRequestedAt, DateTime.UtcNow));

            if (updated == 1)
            {
                backgroundJobClient.Enqueue<IBirdListImportService>(service => service.ImportMissingBirdList(reserveId));
            }
        }
    }
}
