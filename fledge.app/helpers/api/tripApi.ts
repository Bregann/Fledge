import { authApiClient } from '@/helpers/api/apiClient'
import { throwIfFailed } from '@/helpers/api/apiError'
import { photoApi } from '@/helpers/api/photoApi'
import { TripSenderApi } from '@/helpers/trips/tripSender'
import { TripDto } from '@/interfaces/api/trips/TripDto'

/** Sends trips and their photos in the background, so it says nothing when there's no signal */
export const tripApi: TripSenderApi = {
  ...photoApi,
  saveTrip: async (trip) => {
    const response = await authApiClient.put<TripDto>('/api/Trips/SaveTrip', trip, { isQuiet: true })
    throwIfFailed(response, "That trip couldn't be saved")
    return response.data
  },
  deleteTrip: async (id) => {
    throwIfFailed(await authApiClient.delete(`/api/Trips/DeleteTrip/${id}`, { isQuiet: true }), "That trip couldn't be deleted")
  },
}
