import { DeviceTrip, DeviceTrips } from '@/interfaces/DeviceTrips'
import { TripDto } from '@/interfaces/api/trips/TripDto'

export const noDeviceTrips: DeviceTrips = { openTripId: null, trips: [], deletedIds: [] }

/** Once the server has a trip, the device only needs it while it's open */
const tidy = (device: DeviceTrips): DeviceTrips => ({
  ...device,
  trips: device.trips.filter((entry) => !entry.isSent || entry.trip.id === device.openTripId),
})

const replace = (device: DeviceTrips, id: string, entry: DeviceTrip): DeviceTrips => tidy({
  ...device,
  trips: [...device.trips.filter((existing) => existing.trip.id !== id), entry],
})

export const findOpenTrip = (device: DeviceTrips): TripDto | null => device.trips.find((entry) => entry.trip.id === device.openTripId)?.trip ?? null

/** Puts a changed trip on the device, to be sent */
export const putTrip = (device: DeviceTrips, trip: TripDto): DeviceTrips => replace(device, trip.id, { trip, isSent: false, problem: null })

/** Shows a trip on the Trip tab. One from the server hasn't been changed yet, so there's nothing to send */
export const openTrip = (device: DeviceTrips, trip: TripDto): DeviceTrips => tidy({
  ...device,
  openTripId: trip.id,
  trips: device.trips.some((entry) => entry.trip.id === trip.id) ? device.trips : [...device.trips, { trip, isSent: true, problem: null }],
})

export const closeTrip = (device: DeviceTrips): DeviceTrips => tidy({ ...device, openTripId: null })

export const deleteTrip = (device: DeviceTrips, id: string): DeviceTrips => ({
  openTripId: device.openTripId === id ? null : device.openTripId,
  trips: device.trips.filter((entry) => entry.trip.id !== id),
  deletedIds: [...device.deletedIds.filter((deletedId) => deletedId !== id), id],
})

/** The server has the version changed at `sentChangedAt`. If it's been changed since, there's still something to send */
export const markSaved = (device: DeviceTrips, saved: TripDto, sentChangedAt: string): DeviceTrips => {
  const entry = device.trips.find((existing) => existing.trip.id === saved.id)

  return entry?.trip.changedAt === sentChangedAt ? replace(device, saved.id, { trip: saved, isSent: true, problem: null }) : device
}

export const markRefused = (device: DeviceTrips, id: string, sentChangedAt: string, problem: string): DeviceTrips => ({
  ...device,
  trips: device.trips.map((entry) => entry.trip.id === id && entry.trip.changedAt === sentChangedAt ? { ...entry, problem } : entry),
})

export const markDeleted = (device: DeviceTrips, id: string): DeviceTrips => ({ ...device, deletedIds: device.deletedIds.filter((deletedId) => deletedId !== id) })

export const tripsToSend = (device: DeviceTrips): TripDto[] => device.trips.filter((entry) => !entry.isSent && entry.problem === null).map((entry) => entry.trip)

/** Everything someone has found: what the server knows, with this device's own changes on top. The latest first */
export const mergeTrips = (serverTrips: TripDto[], device: DeviceTrips): TripDto[] => {
  const onDevice = new Set([...device.trips.map((entry) => entry.trip.id), ...device.deletedIds])

  return [...serverTrips.filter((trip) => !onDevice.has(trip.id)), ...device.trips.map((entry) => entry.trip)]
    .sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt))
}
