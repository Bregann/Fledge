import { FoundBird, FoundState } from '@/interfaces/FoundBird'
import { TripPhoto } from '@/interfaces/TripPhoto'
import { TripDto } from '@/interfaces/api/trips/TripDto'

export type FoundBirds = ReadonlyMap<string, FoundBird>

export interface CollectionProgress {
  photographed: number
  /** Seen but not photographed */
  seen: number
  heard: number
  /** All of the above */
  found: number
  /** The birds that count towards completing it */
  total: number
}

const rank: Record<FoundState, number> = { Heard: 1, Seen: 2, Photographed: 3 }

export const isBetterState = (state: FoundState, than: FoundState): boolean => rank[state] > rank[than]

const isBetter = (found: FoundBird, than: FoundBird | undefined): boolean => than === undefined
  || isBetterState(found.state, than.state)
  || (found.state === than.state && Date.parse(found.foundAt) < Date.parse(than.foundAt))

/** Each bird once, by its code, as it was best found on these trips. Photos can be from other trips too */
export const findBirds = (trips: TripDto[], photos: TripPhoto[]): FoundBirds => {
  const birds = new Map<string, FoundBird>()
  // The last one set is the first in the list, which is the latest
  const latestPhotos = new Map([...photos].reverse().map((photo) => [`${photo.tripId} ${photo.code}`, photo]))

  trips.forEach((trip) => trip.sightings.forEach(({ code, method, foundAt }) => {
    const photo = latestPhotos.get(`${trip.id} ${code}`) ?? null
    const found: FoundBird = { code, state: photo === null ? method : 'Photographed', foundAt, reserveId: trip.reserveId, photo }

    if (isBetter(found, birds.get(code))) {
      birds.set(code, found)
    }
  }))

  return birds
}

/** Every bird they've found anywhere, the newest first */
export const makeLifeList = (trips: TripDto[], photos: TripPhoto[]): FoundBird[] => [...findBirds(trips, photos).values()]
  .sort((a, b) => Date.parse(b.foundAt) - Date.parse(a.foundAt))

export const countState = (birds: Iterable<FoundBird>, state: FoundState): number => [...birds].filter((bird) => bird.state === state).length

/** How much of a reserve's collection is done. Birds that aren't regulars there are a bonus and don't count */
export const measureProgress = (found: FoundBirds, regulars: string[]): CollectionProgress => {
  const birds = regulars.flatMap((code) => found.get(code) ?? [])

  return {
    photographed: countState(birds, 'Photographed'),
    seen: countState(birds, 'Seen'),
    heard: countState(birds, 'Heard'),
    found: birds.length,
    total: regulars.length,
  }
}

/** What had been found at a trip's reserve before it */
export const findBirdsBefore = (trip: TripDto, trips: TripDto[], photos: TripPhoto[]): FoundBirds => findBirds(
  trips.filter((other) => other.id !== trip.id && other.reserveId === trip.reserveId && Date.parse(other.startedAt) < Date.parse(trip.startedAt)),
  photos
)

/** The birds on a trip that hadn't been found at that reserve before it */
export const findNewBirds = (trip: TripDto, trips: TripDto[]): string[] => {
  const before = findBirdsBefore(trip, trips, [])
  return trip.sightings.map((sighting) => sighting.code).filter((code) => !before.has(code))
}
