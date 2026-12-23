import { milesBetween } from '@/helpers/geo/distanceHelper'
import { LngLat } from '@/interfaces/Map'
import { ReserveSummaryDto } from '@/interfaces/api/reserves/ReserveSummaryDto'

export interface ListedReserve {
  reserve: ReserveSummaryDto
  /** Null until they've shared where they are */
  miles: number | null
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
