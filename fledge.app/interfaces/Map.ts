export type LngLat = [longitude: number, latitude: number]

export type MapBounds = [west: number, south: number, east: number, north: number]

/** What the map is showing */
export interface MapRegion {
  bounds: MapBounds
  zoom: number
}

/** Somewhere to move the map to. A new object moves it, even to the same place again; without a zoom, the zoom stays as it is */
export type MapFocus = { center: LngLat, zoom?: number } | { bounds: MapBounds }

/** The coordinates of a GeoJSON MultiPolygon */
export type MapBoundary = LngLat[][][]
