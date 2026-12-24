using Fledge.Domain.Database.Context;
using Fledge.Domain.Interfaces.Api.Auth;
using Fledge.Domain.Interfaces.Helpers.Auth;
using Fledge.Domain.Interfaces.Helpers.Photos;
using Microsoft.EntityFrameworkCore;
using Serilog;

namespace Fledge.Domain.Services.Auth
{
    public class AccountService(AppDbContext context, IUserContextHelper userContextHelper, IPhotoFileHelper photoFileHelper) : IAccountService
    {
        public async Task DeleteAccount()
        {
            var userId = userContextHelper.GetUserId();
            var photoKeys = await context.Photos
                .Where(photo => photo.Sighting.Trip.UserId == userId)
                .Select(photo => photo.Key)
                .ToListAsync();

            // Everything else they have goes with the user's row
            await context.Users.Where(user => user.Id == userId).ExecuteDeleteAsync();

            // The files last: if it stops here, DeleteUnusedFiles clears up the rest
            foreach (var key in photoKeys)
            {
                photoFileHelper.Delete(key);
            }

            Log.Information($"[Auth] User {userId} deleted their account");
        }
    }
}
