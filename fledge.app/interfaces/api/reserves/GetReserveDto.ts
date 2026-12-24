import { MapBoundary } from '@/interfaces/Map'

export interface GetReserveDto {
  id: number
  name: string
  county: string
  operator: string | null
  website: string | null
  latitude: number
  longitude: number
  areaHectares: number
  /** Its boundary is only a circle around about the right place */
  isRoughArea: boolean
  boundary: MapBoundary
}
