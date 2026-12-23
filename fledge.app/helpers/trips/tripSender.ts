import { ApiError } from '@/helpers/api/apiError'
import { markDeleted, markPhotoDeleted, markPhotoRefused, markPhotoSaved, markRefused, markSaved, photosToSend, tripsToSend } from '@/helpers/trips/deviceTrips'
import { TripStore } from '@/helpers/trips/tripStore'
import { DevicePhoto } from '@/interfaces/DeviceTrips'
import { PhotoFiles } from '@/interfaces/PhotoFiles'
import { PhotoDto } from '@/interfaces/api/photos/PhotoDto'
import { TripDto } from '@/interfaces/api/trips/TripDto'

export interface TripSenderApi {
  /** Resolves to the trip as the server now has it */
  saveTrip: (_trip: TripDto) => Promise<TripDto>
  deleteTrip: (_id: string) => Promise<void>
  savePhoto: (_photo: DevicePhoto, _file: Blob) => Promise<PhotoDto>
  deletePhoto: (_id: string) => Promise<void>
}

export interface TripSenderEvents {
  onSaved: (_trip: TripDto) => Promise<void>
  onDeleted: (_id: string) => Promise<void>
  onPhotoSaved: (_photo: PhotoDto) => Promise<void>
  onPhotoDeleted: (_id: string) => Promise<void>
}

// Sending the same thing again would get the same answer. Anything else, such as no signal or a busy server, is worth another go
const NOT_FOUND = 404
const REFUSED_STATUSES = [400, NOT_FOUND, 413]

/** Tries to send something. If the server won't have it, that's noted rather than thrown, so the rest can still go */
const sendOrNote = async (send: () => Promise<void>, onRefused: (_problem: string, _status: number) => Promise<unknown>): Promise<void> => {
  try {
    await send()
  } catch (error) {
    if (!(error instanceof ApiError) || !REFUSED_STATUSES.includes(error.status)) {
      throw error
    }

    await onRefused(error.message, error.status)
  }
}

/**
 * Sends everything that's waiting, one at a time: trips before photos, which are quicker and matter more. Rejects at the first
 * that doesn't get through, leaving the rest waiting
 */
export const sendWaitingTrips = async (store: TripStore, files: PhotoFiles, api: TripSenderApi, events: TripSenderEvents): Promise<void> => {
  const device = await store.read()

  for (const id of device.deletedIds) {
    await api.deleteTrip(id)
    // The server's list changes first each time, so a trip never comes back or disappears for a moment in between
    await events.onDeleted(id)
    await store.update((current) => markDeleted(current, id))
  }

  for (const trip of tripsToSend(device)) {
    await sendOrNote(async () => {
      const saved = await api.saveTrip(trip)
      await events.onSaved(saved)
      await store.update((current) => markSaved(current, saved, trip.changedAt))
    }, (problem) => store.update((current) => markRefused(current, trip.id, trip.changedAt, problem)))
  }

  for (const id of device.deletedPhotoIds) {
    await api.deletePhoto(id)
    await events.onPhotoDeleted(id)
    await store.update((current) => markPhotoDeleted(current, id))
    await files.remove(id)
  }

  // Looked up again, because which photos can go depends on the trips that just went
  for (const photo of photosToSend(await store.read())) {
    await sendOrNote(async () => {
      const file = await files.getUpload(photo.id)

      if (file === null) {
        await store.update((current) => markPhotoRefused(current, photo.id, "A photo isn't on this device any more"))
        return
      }

      await events.onPhotoSaved(await api.savePhoto(photo, file))
      await store.update((current) => markPhotoSaved(current, photo.id))
      await files.remove(photo.id)
    }, (problem, status) => store.update((current) => status === NOT_FOUND
      // Its bird has come off the trip on another device, which takes its photos too
      ? markPhotoSaved(current, photo.id)
      : markPhotoRefused(current, photo.id, problem)))
  }
}
