using Fledge.Domain.Database.Context;
using Fledge.Domain.Database.Models;
using Fledge.Domain.DTOs.Photos.Requests;
using Fledge.Domain.DTOs.Photos.Responses;
using Fledge.Domain.Interfaces.Api.Photos;
using Fledge.Domain.Interfaces.Helpers.Auth;
using Fledge.Domain.Interfaces.Helpers.Photos;
using Fledge.Domain.Results;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using System.Linq.Expressions;
using System.Security.Cryptography;

namespace Fledge.Domain.Services.Photos
{
    public class PhotoService(
        AppDbContext context,
        IUserContextHelper userContextHelper,
        IPhotoResizeHelper photoResizeHelper,
        IPhotoFileHelper photoFileHelper,
        TimeProvider timeProvider) : IPhotoService
    {
        private const int MostPerSighting = 20;
        private const int MostPerAccount = 2000;

        public static readonly Expression<Func<Photo, PhotoDto>> ToDto = photo => new PhotoDto
        {
            Id = photo.Id,
            TripId = photo.Sighting.TripId,
            Code = photo.Sighting.Species.Code,
            Key = photo.Key,
            AddedAt = photo.AddedAt
        };

        public async Task<Result<PhotoDto>> SavePhoto(SavePhotoRequest request, Stream file)
        {
            if (request.Id == Guid.Empty)
            {
                return Result<PhotoDto>.Fail("That photo has no id");
            }

            var userId = userContextHelper.GetUserId();
            var saved = await FindPhoto(request.Id, userId);

            if (saved != null)
            {
                return Result<PhotoDto>.Ok(saved);
            }

            var sighting = await context.Sightings
                .Where(sighting => sighting.TripId == request.TripId && sighting.Trip.UserId == userId && sighting.Species.Code == request.Code)
                .Select(sighting => new { sighting.Id, PhotoCount = sighting.Photos.Count })
                .FirstOrDefaultAsync();

            if (sighting == null)
            {
                return Result<PhotoDto>.NotFoundFail("That bird isn't on the trip any more, so its photo wasn't saved");
            }

            if (sighting.PhotoCount >= MostPerSighting)
            {
                return Result<PhotoDto>.Fail($"A bird can have {MostPerSighting} photos on each trip");
            }

            if (await context.Photos.CountAsync(photo => photo.Sighting.Trip.UserId == userId) >= MostPerAccount)
            {
                return Result<PhotoDto>.Fail($"You can keep {MostPerAccount:N0} photos. Delete some to add more");
            }

            using var data = new MemoryStream();
            await file.CopyToAsync(data);

            if (photoResizeHelper.Resize(data.ToArray()) is not { } resized)
            {
                return Result<PhotoDto>.Fail("That file isn't a photo Fledge can open");
            }

            var photo = new Photo
            {
                Id = request.Id,
                SightingId = sighting.Id,
                Key = new Guid(RandomNumberGenerator.GetBytes(16)),
                AddedAt = request.AddedAt.ToUniversalTime()
            };

            // The files first, so there's never a photo without them. If it stops here, DeleteUnusedFiles clears them up
            await photoFileHelper.Save(photo.Key, resized);
            context.Photos.Add(photo);

            try
            {
                await context.SaveChangesAsync();
            }
            catch (DbUpdateException ex)
            {
                photoFileHelper.Delete(photo.Key);

                // Being saved by another request at the same moment, or its bird has just been taken off the trip
                if (ex.InnerException is not PostgresException { SqlState: PostgresErrorCodes.UniqueViolation or PostgresErrorCodes.ForeignKeyViolation })
                {
                    throw;
                }

                return Result<PhotoDto>.ConflictFail("That photo couldn't be saved just now. Try again in a moment");
            }

            return Result<PhotoDto>.Ok((await FindPhoto(photo.Id, userId))!);
        }

        public async Task DeletePhoto(Guid photoId)
        {
            var userId = userContextHelper.GetUserId();
            var photo = await FindPhoto(photoId, userId);

            if (photo != null)
            {
                await context.Photos.Where(existing => existing.Id == photoId).ExecuteDeleteAsync();
                photoFileHelper.Delete(photo.Key);
            }
        }

        public async Task DeleteUnusedFiles()
        {
            // Newer ones could be in the middle of being saved
            var keys = photoFileHelper.FindSavedBefore(timeProvider.GetUtcNow().UtcDateTime.AddDays(-1));
            var used = await context.Photos.Select(photo => photo.Key).ToHashSetAsync();

            foreach (var key in keys.Where(key => !used.Contains(key)))
            {
                photoFileHelper.Delete(key);
            }
        }

        private async Task<PhotoDto?> FindPhoto(Guid photoId, int userId)
        {
            return await context.Photos
                .Where(photo => photo.Id == photoId && photo.Sighting.Trip.UserId == userId)
                .Select(ToDto)
                .FirstOrDefaultAsync();
        }
    }
}
