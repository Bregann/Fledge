import { FoundBird } from '@/interfaces/FoundBird'
import { TripDto } from '@/interfaces/api/trips/TripDto'
import { SightingMethod } from '@/interfaces/api/trips/TripSightingDto'

export type FoundBirds = ReadonlyMap<string, FoundBird>

export interface CollectionProgress {
  seen: number
  heard: number
  /** The birds that count towards completing it */
  total: number
}

const rank: Record<SightingMethod, number> = { Heard: 1, Seen: 2 }

const isBetter = (found: FoundBird, than: FoundBird | undefined): boolean => than === undefined
  || rank[found.method] > rank[than.method]
  || (found.method === than.method && Date.parse(found.foundAt) < Date.parse(than.foundAt))

/** Each bird once, by its code, as it was best found on these trips */
export const findBirds = (trips: TripDto[]): FoundBirds => {
  const birds = new Map<string, FoundBird>()

  trips.forEach((trip) => trip.sightings.forEach(({ code, method, foundAt }) => {
    const found = { code, method, foundAt, reserveId: trip.reserveId }

    if (isBetter(found, birds.get(code))) {
      birds.set(code, found)
    }
  }))

  return birds
}

/** Every bird they've found anywhere, the newest first */
export const makeLifeList = (trips: TripDto[]): FoundBird[] => [...findBirds(trips).values()].sort((a, b) => Date.parse(b.foundAt) - Date.parse(a.foundAt))

export const countMethod = (birds: Iterable<FoundBird>, method: SightingMethod): number => [...birds].filter((bird) => bird.method === method).length

/** How much of a reserve's collection is done. Birds that aren't regulars there are a bonus and don't count */
export const measureProgress = (found: FoundBirds, regulars: string[]): CollectionProgress => {
  const birds = regulars.flatMap((code) => found.get(code) ?? [])
  return { seen: countMethod(birds, 'Seen'), heard: countMethod(birds, 'Heard'), total: regulars.length }
}

/** What had been found at a trip's reserve before it */
export const findBirdsBefore = (trip: TripDto, trips: TripDto[]): FoundBirds => findBirds(
  trips.filter((other) => other.id !== trip.id && other.reserveId === trip.reserveId && Date.parse(other.startedAt) < Date.parse(trip.startedAt))
)

/** The birds on a trip that hadn't been found at that reserve before it */
export const findNewBirds = (trip: TripDto, trips: TripDto[]): string[] => {
  const before = findBirdsBefore(trip, trips)
  return trip.sightings.map((sighting) => sighting.code).filter((code) => !before.has(code))
}
