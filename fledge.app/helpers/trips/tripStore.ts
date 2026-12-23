import { noDeviceTrips } from '@/helpers/trips/deviceTrips'
import { DataStorage } from '@/interfaces/DataStorage'
import { DeviceTrips } from '@/interfaces/DeviceTrips'

export interface TripStore {
  read: () => Promise<DeviceTrips>
  /** Makes a change and resolves to the result. Changes wait their turn, so none is lost to another made at the same time */
  update: (_change: (_device: DeviceTrips) => DeviceTrips) => Promise<DeviceTrips>
}

const parse = (saved: string | null): DeviceTrips => {
  try {
    const device = saved === null ? noDeviceTrips : { ...noDeviceTrips, ...JSON.parse(saved) as Partial<DeviceTrips> }
    // A trip saved by an earlier version of the app doesn't have everything a trip has now
    return { ...device, trips: device.trips.map((entry) => ({ ...entry, trip: { ...entry.trip, unsure: entry.trip.unsure ?? [] } })) }
  } catch {
    return noDeviceTrips
  }
}

/** Each account's trips are apart, so signing out doesn't lose any that are waiting, or show them to anyone else */
export const tripStoreKey = (username: string): string => `fledge_trips_${username}`

/**
 * One account's trips on this device. It reads the saved copy before every change, since another browser tab could have
 * changed it. If the device won't save, it carries on from memory and `onSaveFailed` says so
 */
export const createTripStore = (storage: DataStorage, username: string, onSaveFailed: () => void): TripStore => {
  const key = tripStoreKey(username)
  let turn: Promise<unknown> = Promise.resolve()
  let unsaved: DeviceTrips | null = null

  const load = async (): Promise<DeviceTrips> => {
    if (unsaved !== null) {
      return unsaved
    }

    try {
      return parse(await storage.getItem(key))
    } catch {
      return noDeviceTrips
    }
  }

  const takeTurn = <T>(work: () => Promise<T>): Promise<T> => {
    const result = turn.then(work)
    turn = result.catch(() => {})
    return result
  }

  return {
    read: () => takeTurn(load),
    update: (change) => takeTurn(async () => {
      const next = change(await load())

      try {
        await storage.setItem(key, JSON.stringify(next))
        unsaved = null
      } catch {
        // Once per failure, not on every tick after it
        if (unsaved === null) {
          onSaveFailed()
        }

        unsaved = next
      }

      return next
    }),
  }
}
