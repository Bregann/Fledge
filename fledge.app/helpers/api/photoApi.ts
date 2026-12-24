import { authApiClient } from '@/helpers/api/apiClient'
import { throwIfFailed } from '@/helpers/api/apiError'
import { DevicePhoto } from '@/interfaces/DeviceTrips'
import { PhotoDto } from '@/interfaces/api/photos/PhotoDto'
import { SuggestBirdsDto } from '@/interfaces/api/photos/SuggestBirdsDto'

// A photo is about half a megabyte, and signal on a reserve can be very slow
const TIMEOUT_MS = 120000

export const photoApi = {
  /** Sent in the background, so it says nothing when there's no signal */
  savePhoto: async (photo: DevicePhoto, file: Blob): Promise<PhotoDto> => {
    const form = new FormData()
    form.append('id', photo.id)
    form.append('tripId', photo.tripId)
    form.append('code', photo.code)
    form.append('addedAt', photo.addedAt)
    form.append('file', file)

    const response = await authApiClient.put<PhotoDto>('/api/Photos/SavePhoto', form, {
      isQuiet: true,
      timeout: TIMEOUT_MS,
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    throwIfFailed(response, "That photo couldn't be saved")
    return response.data
  },
  /** Which birds a photo could be of, out of those usually at a reserve in a month (0 is January), or all of them with no reserve. The photo isn't kept */
  suggestBirds: async (reserveId: number | undefined, month: number, file: Blob): Promise<SuggestBirdsDto> => {
    const form = new FormData()

    if (reserveId !== undefined) {
      form.append('reserveId', String(reserveId))
    }

    form.append('month', String(month + 1))
    form.append('file', file)

    const response = await authApiClient.post<SuggestBirdsDto>('/api/Photos/SuggestBirds', form, {
      isQuiet: true,
      timeout: TIMEOUT_MS,
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    throwIfFailed(response, "Fledge couldn't look at that photo")
    return response.data
  },
  deletePhoto: async (id: string): Promise<void> => {
    throwIfFailed(await authApiClient.delete(`/api/Photos/DeletePhoto/${id}`, { isQuiet: true }), "That photo couldn't be deleted")
  },
}
