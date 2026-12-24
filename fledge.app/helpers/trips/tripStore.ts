import { addDeviceTrips, noDeviceTrips } from '@/helpers/trips/deviceTrips'
import { DataStorage } from '@/interfaces/DataStorage'
import { DeviceTrips } from '@/interfaces/DeviceTrips'

export interface TripStore {
  read: () => Promise<DeviceTrips>
  /** Makes a change and resolves to the result. Changes wait their turn, so none is lost to another made at the same time */
  update: (_change: (_device: DeviceTrips) => DeviceTrips) => Promise<DeviceTrips>
  /** The photos that are waiting, or null when some trips couldn't be read: then any file here could be one of theirs */
  readPhotoIds: () => Promise<string[] | null>
}

export interface TripStoreEvents {
  /** The device won't save. Once each time it stops, not on every tick after it */
  onSaveFailed: () => void
  /** The saved trips made no sense, so it started again. What was there is kept under damagedTripsKey */
  onDamaged: () => void
}

/** Throws if it's damaged */
const parse = (saved: string | null): DeviceTrips => {
  const device = saved === null ? noDeviceTrips : { ...noDeviceTrips, ...JSON.parse(saved) as Partial<DeviceTrips> }
  // A trip saved by an earlier version of the app doesn't have everything a trip has now
  return { ...device, trips: device.trips.map((entry) => ({ ...entry, trip: { ...entry.trip, unsure: entry.trip.unsure ?? [] } })) }
}

/** Each account's trips are apart, so signing out doesn't lose any that are waiting, or show them to anyone else */
export const tripStoreKey = (username: string): string => `fledge_trips_${username}`

export const damagedTripsKey = (username: string): string => `${tripStoreKey(username)}_damaged`

/**
 * One account's trips on this device. It reads the saved copy before every change, since another browser tab could have
 * changed it. If the device won't read or save, it carries on from memory, and never saves over trips it hasn't read
 */
export const createTripStore = (storage: DataStorage, username: string, { onSaveFailed, onDamaged }: TripStoreEvents): TripStore => {
  const key = tripStoreKey(username)
  let turn: Promise<unknown> = Promise.resolve()
  /** The last copy read or made */
  let latest: DeviceTrips | null = null
  /** What's only in memory, because the device wouldn't save it */
  let unsaved: DeviceTrips | null = null
  /** `unsaved` was made without the saved copy, so there may be more in that */
  let isPartial = false

  const readSaved = async (): Promise<DeviceTrips> => {
    // Tried twice, as a device that's busy often manages it the second time
    const saved = await storage.getItem(key).catch(() => storage.getItem(key))

    try {
      return parse(saved)
    } catch {
      await storage.setItem(damagedTripsKey(username), saved ?? '')
      await storage.removeItem(key)
      onDamaged()
      return noDeviceTrips
    }
  }

  const load = async (): Promise<DeviceTrips> => {
    if (unsaved !== null && !isPartial) {
      return unsaved
    }

    try {
      const saved = await readSaved()

      if (unsaved !== null) {
        unsaved = addDeviceTrips(saved, unsaved)
      }

      isPartial = false
      latest = unsaved ?? saved
    } catch {
      isPartial = latest === null || isPartial
    }

    return latest ?? noDeviceTrips
  }

  const save = async (next: DeviceTrips): Promise<void> => {
    try {
      if (isPartial) {
        throw new Error("The saved trips haven't been read")
      }

      await storage.setItem(key, JSON.stringify(next))
      unsaved = null
    } catch {
      if (unsaved === null) {
        onSaveFailed()
      }

      unsaved = next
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
      await save(next)
      latest = next
      return next
    }),
    readPhotoIds: () => takeTurn(async () => {
      const device = await load()
      const isDamaged = await storage.getItem(damagedTripsKey(username)).then((damaged) => damaged !== null, () => true)
      return isPartial || isDamaged ? null : device.photos.map((photo) => photo.id)
    }),
  }
}
