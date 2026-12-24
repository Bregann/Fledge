import { circleAround } from '@/helpers/geo/boundaryHelper'
import { milesBetween } from '@/helpers/geo/distanceHelper'
import { LngLat, MapBoundary } from '@/interfaces/Map'
import { ReserveAreaDto } from '@/interfaces/api/reserves/ReserveAreaDto'
import { ReserveSummaryDto } from '@/interfaces/api/reserves/ReserveSummaryDto'

/** What's typed in about a reserve */
export interface ReserveFields {
  name: string
  county: string
  operator: string
}

export type CircleSize = 'small' | 'medium' | 'large'

/** Which area a new reserve covers: one from OpenStreetMap, by its reference, or a circle */
export type AreaChoice = { osm: string } | { circle: CircleSize }

export const CIRCLE_RADIUS_KM: Record<CircleSize, number> = { small: 0.5, medium: 1, large: 2 }

/** The first one that isn't in Fledge yet, as the likeliest come first */
export const likeliestArea = (areas: ReserveAreaDto[]): AreaChoice => {
  const area = areas.find(({ isAdded }) => !isAdded)
  return area ? { osm: area.osm } : { circle: 'medium' }
}

export const findArea = (areas: ReserveAreaDto[], choice: AreaChoice): ReserveAreaDto | undefined =>
  'osm' in choice ? areas.find(({ osm }) => osm === choice.osm) : undefined

export const boundaryOfChoice = (areas: ReserveAreaDto[], choice: AreaChoice, place: LngLat): MapBoundary | null =>
  'circle' in choice ? circleAround(place, CIRCLE_RADIUS_KM[choice.circle]) : findArea(areas, choice)?.boundary ?? null

// Further than this it could easily be the next county
const SAME_COUNTY_MILES = 15

const nearestCounty = (reserves: ReserveSummaryDto[], place: LngLat): string => {
  const [nearest] = reserves
    .map(({ county, longitude, latitude }) => ({ county, miles: milesBetween(place, [longitude, latitude]) }))
    .sort((a, b) => a.miles - b.miles)

  return nearest && nearest.miles <= SAME_COUNTY_MILES ? nearest.county : ''
}

/** A first go at the details, to be checked: "RSPB Strumpshaw Fen Nature Reserve" is Strumpshaw Fen, looked after by the RSPB */
export const suggestFields = (area: ReserveAreaDto | undefined, reserves: ReserveSummaryDto[], place: LngLat): ReserveFields => {
  const mapName = area?.name ?? ''
  const isRspb = mapName.startsWith('RSPB ')
  const name = mapName.replace(/^RSPB /, '').replace(/ (?:(?:Local|National) )?Nature Reserve$/, '')

  return { name, county: nearestCounty(reserves, place), operator: area?.operator ?? (isRspb ? 'RSPB' : '') }
}

export const canSaveReserve = ({ name, county }: ReserveFields): boolean => name.trim() !== '' && county.trim() !== ''
