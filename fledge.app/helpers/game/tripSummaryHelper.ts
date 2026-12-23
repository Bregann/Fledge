import { describeNextBadge, findBadge } from '@/helpers/game/badgeHelper'
import { Collected } from '@/helpers/game/findHelper'
import { SetProgress, measureSet } from '@/helpers/game/seasonalSetHelper'
import { CollectionProgress, findBirds, findBirdsBefore, isBetterState, measureProgress } from '@/helpers/trips/collectionHelper'
import { FoundBird } from '@/interfaces/FoundBird'
import { TripDto } from '@/interfaces/api/trips/TripDto'

export interface TripChange {
  bird: FoundBird
  /** e.g. "New here: seen" or "Heard before, now seen" */
  what: string
}

export interface TripSummary {
  before: CollectionProgress
  after: CollectionProgress
  /** Birds that are new to the reserve, then ones found better than before */
  changes: TripChange[]
  /** The seasonal sets it moved on */
  sets: SetProgress[]
}

/** What a trip did for a reserve's collection, as things stood when it ended */
export const summariseTrip = (trip: TripDto, { trips, photos, regulars, sets }: Collected): TripSummary => {
  const earlier = trips.filter((other) => other.id !== trip.id && Date.parse(other.startedAt) < Date.parse(trip.startedAt))
  const foundBefore = findBirdsBefore(trip, trips, photos)
  const foundAfter = findBirds([...earlier.filter((other) => other.reserveId === trip.reserveId), trip], photos)

  const changes = trip.sightings.flatMap(({ code }) => {
    const bird = foundAfter.get(code)!
    const before = foundBefore.get(code)

    if (before === undefined) {
      return [{ bird, what: `New here: ${bird.state.toLowerCase()}` }]
    }

    return isBetterState(bird.state, before.state) ? [{ bird, what: `${before.state} before, now ${bird.state.toLowerCase()}` }] : []
  })

  return {
    before: measureProgress(foundBefore, regulars),
    after: measureProgress(foundAfter, regulars),
    changes: [...changes.filter(({ bird }) => !foundBefore.has(bird.code)), ...changes.filter(({ bird }) => foundBefore.has(bird.code))],
    sets: sets
      .filter((set) => measureSet(set, [...earlier, trip], photos).found.size > measureSet(set, earlier, photos).found.size)
      .map((set) => measureSet(set, [...earlier, trip], photos)),
  }
}

/** e.g. "Up from 31 before this trip. 2 more for silver." */
export const describeGain = (before: CollectionProgress, after: CollectionProgress): string => {
  const badge = findBadge(after)
  const next = `${describeNextBadge(after)}.`

  if (after.found === before.found) {
    return `The same as before this trip. ${next}`
  }

  const gain = before.found === 0 ? 'Your first birds here.' : `Up from ${before.found} before this trip.`
  return badge !== null && badge !== findBadge(before) ? `${gain} That earned you ${badge.toLowerCase()}!` : `${gain} ${next}`
}
