import { MapBoundary } from '@/interfaces/Map'

/** An area on OpenStreetMap that could be a reserve */
export interface ReserveAreaDto {
  /** e.g. "way/123" */
  osm: string
  name: string
  /** What the map says it is, e.g. "Nature reserve" */
  kind: string
  operator: string | null
  areaHectares: number
  boundary: MapBoundary
  /** One of Fledge's reserves already */
  isAdded: boolean
}
