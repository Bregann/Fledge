import { DevicePhoto, DeviceTrip, DeviceTrips } from '@/interfaces/DeviceTrips'
import { PhotoSource, TripPhoto } from '@/interfaces/TripPhoto'
import { PhotoDto } from '@/interfaces/api/photos/PhotoDto'
import { TripDto } from '@/interfaces/api/trips/TripDto'

export const noDeviceTrips: DeviceTrips = { openTripId: null, trips: [], deletedIds: [], photos: [], deletedPhotoIds: [] }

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

const hasBird = (trip: TripDto, code: string): boolean => trip.sightings.some((sighting) => sighting.code === code)

/** Puts a changed trip on the device, to be sent. A bird that's come off it takes its photos too */
export const putTrip = (device: DeviceTrips, trip: TripDto): DeviceTrips => replace({
  ...device,
  photos: device.photos
    .filter((photo) => photo.tripId !== trip.id || hasBird(trip, photo.code))
    // The change could have put right whatever was wrong
    .map((photo) => photo.tripId === trip.id ? { ...photo, problem: null } : photo),
}, trip.id, { trip, isSent: false, problem: null })

/** Shows a trip on the Trip tab. One from the server hasn't been changed yet, so there's nothing to send */
export const openTrip = (device: DeviceTrips, trip: TripDto): DeviceTrips => tidy({
  ...device,
  openTripId: trip.id,
  trips: device.trips.some((entry) => entry.trip.id === trip.id) ? device.trips : [...device.trips, { trip, isSent: true, problem: null }],
})

export const closeTrip = (device: DeviceTrips): DeviceTrips => tidy({ ...device, openTripId: null })

export const deleteTrip = (device: DeviceTrips, id: string): DeviceTrips => ({
  ...device,
  openTripId: device.openTripId === id ? null : device.openTripId,
  trips: device.trips.filter((entry) => entry.trip.id !== id),
  deletedIds: [...device.deletedIds.filter((deletedId) => deletedId !== id), id],
  photos: device.photos.filter((photo) => photo.tripId !== id),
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

/** Puts two copies together, where `newer` was made without seeing `saved` */
export const addDeviceTrips = (saved: DeviceTrips, newer: DeviceTrips): DeviceTrips => {
  const missing = <T>(items: T[], known: T[], idOf: (_item: T) => string): T[] => items.filter((item) => known.every((existing) => idOf(existing) !== idOf(item)))
  const itself = (id: string) => id

  return tidy({
    openTripId: newer.openTripId ?? saved.openTripId,
    trips: [...missing(saved.trips, newer.trips, (entry) => entry.trip.id).filter((entry) => !newer.deletedIds.includes(entry.trip.id)), ...newer.trips],
    deletedIds: [...missing(saved.deletedIds, newer.deletedIds, itself), ...newer.deletedIds],
    photos: [
      ...missing(saved.photos, newer.photos, (photo) => photo.id)
        .filter((photo) => !newer.deletedPhotoIds.includes(photo.id) && !newer.deletedIds.includes(photo.tripId)),
      ...newer.photos,
    ],
    deletedPhotoIds: [...missing(saved.deletedPhotoIds, newer.deletedPhotoIds, itself), ...newer.deletedPhotoIds],
  })
}

// ── Photos ──

export const putPhoto = (device: DeviceTrips, photo: DevicePhoto): DeviceTrips => ({ ...device, photos: [...device.photos.filter((existing) => existing.id !== photo.id), photo] })

/** The server is told even about one that hasn't been sent, as it could be on its way */
export const deletePhoto = (device: DeviceTrips, id: string): DeviceTrips => ({
  ...device,
  photos: device.photos.filter((photo) => photo.id !== id),
  deletedPhotoIds: [...device.deletedPhotoIds.filter((deletedId) => deletedId !== id), id],
})

export const markPhotoSaved = (device: DeviceTrips, id: string): DeviceTrips => ({ ...device, photos: device.photos.filter((photo) => photo.id !== id) })

export const markPhotoRefused = (device: DeviceTrips, id: string, problem: string): DeviceTrips => ({
  ...device,
  photos: device.photos.map((photo) => photo.id === id ? { ...photo, problem } : photo),
})

export const markPhotoDeleted = (device: DeviceTrips, id: string): DeviceTrips => ({ ...device, deletedPhotoIds: device.deletedPhotoIds.filter((deletedId) => deletedId !== id) })

/** Not until the server has the trip as it is now, or it wouldn't know which bird a photo is of */
export const photosToSend = (device: DeviceTrips): DevicePhoto[] => device.photos.filter((photo) => photo.problem === null
  && device.trips.every((entry) => entry.trip.id !== photo.tripId || entry.isSent))

/** How many things the server hasn't been told about */
export const countWaiting = (device: DeviceTrips): number => device.trips.filter((entry) => !entry.isSent).length
  + device.deletedIds.length + device.photos.length + device.deletedPhotoIds.length

export const isAnythingToSend = (device: DeviceTrips): boolean => tripsToSend(device).length > 0 || device.deletedIds.length > 0
  || photosToSend(device).length > 0 || device.deletedPhotoIds.length > 0

export const findProblem = (device: DeviceTrips): string | null => [...device.trips, ...device.photos].find((entry) => entry.problem !== null)?.problem ?? null

/** Every photo of a bird that's still on its trip, the server's and this device's own. The latest first */
export const mergePhotos = (
  serverPhotos: PhotoDto[],
  device: DeviceTrips,
  trips: TripDto[],
  serverAddresses: (_key: string) => PhotoSource,
  deviceUris: ReadonlyMap<string, string>
): TripPhoto[] => {
  const onDevice = new Set(device.photos.map((photo) => photo.id))
  const birds = new Set(trips.flatMap((trip) => trip.sightings.map((sighting) => `${trip.id} ${sighting.code}`)))

  const fromServer = serverPhotos
    .filter((photo) => !onDevice.has(photo.id) && !device.deletedPhotoIds.includes(photo.id))
    .map(({ key, ...photo }) => ({ ...photo, source: serverAddresses(key) }))
  const fromDevice = device.photos.map(({ id, tripId, code, addedAt }) => {
    const uri = deviceUris.get(id)
    return { id, tripId, code, addedAt, source: uri === undefined ? null : { small: uri, large: uri } }
  })

  return [...fromServer, ...fromDevice]
    .filter((photo) => birds.has(`${photo.tripId} ${photo.code}`))
    .sort((a, b) => Date.parse(b.addedAt) - Date.parse(a.addedAt))
}
