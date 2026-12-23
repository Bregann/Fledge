import { ApiError } from '@/helpers/api/apiError'
import { markDeleted, markRefused, markSaved, tripsToSend } from '@/helpers/trips/deviceTrips'
import { TripStore } from '@/helpers/trips/tripStore'
import { TripDto } from '@/interfaces/api/trips/TripDto'

export interface TripSenderApi {
  /** Resolves to the trip as the server now has it */
  saveTrip: (_trip: TripDto) => Promise<TripDto>
  deleteTrip: (_id: string) => Promise<void>
}

export interface TripSenderEvents {
  onSaved: (_trip: TripDto) => Promise<void>
  onDeleted: (_id: string) => Promise<void>
}

// Sending the same thing again would get the same answer. Anything else, such as no signal or a busy server, is worth another go
const REFUSED_STATUSES = [400, 404]

/** Sends everything that's waiting, one at a time. Rejects at the first that doesn't get through, leaving the rest waiting */
export const sendWaitingTrips = async (store: TripStore, api: TripSenderApi, events: TripSenderEvents): Promise<void> => {
  const device = await store.read()

  for (const id of device.deletedIds) {
    await api.deleteTrip(id)
    // The server's list changes first each time, so a trip never comes back or disappears for a moment in between
    await events.onDeleted(id)
    await store.update((current) => markDeleted(current, id))
  }

  for (const trip of tripsToSend(device)) {
    try {
      const saved = await api.saveTrip(trip)
      await events.onSaved(saved)
      await store.update((current) => markSaved(current, saved, trip.changedAt))
    } catch (error) {
      if (!(error instanceof ApiError) || !REFUSED_STATUSES.includes(error.status)) {
        throw error
      }

      await store.update((current) => markRefused(current, trip.id, trip.changedAt, error.message))
    }
  }
}
