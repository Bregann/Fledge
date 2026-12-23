import { findBadge } from '@/helpers/game/badgeHelper'
import { isFinished, measureSet } from '@/helpers/game/seasonalSetHelper'
import { CollectionProgress, findBirds, measureProgress } from '@/helpers/trips/collectionHelper'
import { BadgeLevel } from '@/interfaces/BadgeLevel'
import { TripPhoto } from '@/interfaces/TripPhoto'
import { SeasonalSetDto } from '@/interfaces/api/birds/SeasonalSetDto'
import { TripDto } from '@/interfaces/api/trips/TripDto'

export interface Collected {
  trips: TripDto[]
  photos: TripPhoto[]
  /** The birds that count at the trip's reserve */
  regulars: string[]
  sets: SeasonalSetDto[]
}

export interface Find {
  isNewHere: boolean
  isNewEver: boolean
  /** One of the birds that count towards completing the reserve */
  isRegular: boolean
  before: CollectionProgress
  after: CollectionProgress
  /** The badge it earned, if it did */
  badge: BadgeLevel | null
  /** The seasonal sets it was the last bird of */
  finishedSets: SeasonalSetDto[]
}

/** What finding a bird did for them. The trip has the bird on it, whether or not the rest have caught up */
export const measureFind = (trip: TripDto, code: string, { trips, photos, regulars, sets }: Collected): Find => {
  const others = trips.filter((other) => other.id !== trip.id)
  const withIt = [...others, trip]
  const without = [...others, { ...trip, sightings: trip.sightings.filter((sighting) => sighting.code !== code) }]
  const here = (list: TripDto[]) => findBirds(list.filter((other) => other.reserveId === trip.reserveId), photos)

  const foundHere = here(without)
  const before = measureProgress(foundHere, regulars)
  const after = measureProgress(here(withIt), regulars)
  const badge = findBadge(after)

  return {
    isNewHere: !foundHere.has(code),
    isNewEver: !findBirds(without, []).has(code),
    isRegular: regulars.includes(code),
    before,
    after,
    badge: badge === findBadge(before) ? null : badge,
    finishedSets: sets.filter((set) => isFinished(measureSet(set, withIt, photos)) && !isFinished(measureSet(set, without, photos))),
  }
}
