import { milesBetween } from '@/helpers/geo/distanceHelper'
import { LngLat } from '@/interfaces/Map'
import { ReserveSummaryDto } from '@/interfaces/api/reserves/ReserveSummaryDto'

export interface ListedReserve {
  reserve: ReserveSummaryDto
  /** Null until they've shared where they are */
  miles: number | null
}

export interface ReserveFilter {
  visits: 'all' | 'started' | 'notVisited'
  /** Within a day trip of where they are */
  isNearby: boolean
}

export const NEARBY_MILES = 25

export const everyReserve: ReserveFilter = { visits: 'all', isNearby: false }

/** `started` has the ids of the reserves they've been to */
export const filterReserves = (reserves: ReserveSummaryDto[], { visits, isNearby }: ReserveFilter, started: ReadonlySet<number>, position: LngLat | null): ReserveSummaryDto[] => reserves
  .filter(({ id }) => visits === 'all' || started.has(id) === (visits === 'started'))
  .filter(({ longitude, latitude }) => !isNearby || position === null || milesBetween(position, [longitude, latitude]) <= NEARBY_MILES)

/** What to say when a filter leaves nothing */
export const describeNoReserves = ({ visits, isNearby }: ReserveFilter): string => {
  if (visits === 'started') {
    return isNearby ? `You haven't been to a reserve within ${NEARBY_MILES} miles yet.` : "You haven't been to a reserve yet. Start a trip at one and it shows here."
  }

  return visits === 'notVisited' ? "You've been to every reserve here!" : `There are no reserves within ${NEARBY_MILES} miles of you.`
}

// So "st aidans" finds "St Aidan's"
const simplify = (text: string) => text.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim()

/** Reserves whose name or county has every word of the search: nearest first when we know where they are, otherwise by name */
export const listReserves = (reserves: ReserveSummaryDto[], search: string, position: LngLat | null): ListedReserve[] => {
  const words = simplify(search).split(/\s+/)

  return reserves
    .filter((reserve) => {
      const text = simplify(`${reserve.name} ${reserve.county}`)
      return words.every((word) => text.includes(word))
    })
    .map((reserve) => ({ reserve, miles: position && milesBetween(position, [reserve.longitude, reserve.latitude]) }))
    .sort((a, b) => a.miles !== null && b.miles !== null ? a.miles - b.miles : a.reserve.name.localeCompare(b.reserve.name))
}
