import { authApiClient } from '@/helpers/api/apiClient'
import { throwIfFailed } from '@/helpers/api/apiError'
import { DevicePhoto } from '@/interfaces/DeviceTrips'
import { PhotoDto } from '@/interfaces/api/photos/PhotoDto'

// A photo is about half a megabyte, and signal on a reserve can be very slow
const TIMEOUT_MS = 120000

/** Sends photos in the background, so it says nothing when there's no signal */
export const photoApi = {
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
  deletePhoto: async (id: string): Promise<void> => {
    throwIfFailed(await authApiClient.delete(`/api/Photos/DeletePhoto/${id}`, { isQuiet: true }), "That photo couldn't be deleted")
  },
}
