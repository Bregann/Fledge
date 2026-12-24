/** A new reserve, with either an outline from OpenStreetMap or a circle */
export interface AddReserveRequest {
  name: string
  county: string
  operator: string | null
  /** e.g. "way/123" */
  osm?: string
  // The circle, when there's no osm
  latitude?: number
  longitude?: number
  radiusKm?: number
}
