import { LngLat, MapBoundary, MapBounds } from '@/interfaces/Map'

/** The box a boundary fits in, for showing all of it */
export const boundsOf = (boundary: MapBoundary): MapBounds => {
  const points = boundary.flat(2)
  const longitudes = points.map(([longitude]) => longitude)
  const latitudes = points.map(([, latitude]) => latitude)

  // reduce, not Math.min(...), which runs out of stack on a long enough list
  const min = (values: number[]) => values.reduce((a, b) => Math.min(a, b))
  const max = (values: number[]) => values.reduce((a, b) => Math.max(a, b))

  return [min(longitudes), min(latitudes), max(longitudes), max(latitudes)]
}

const KM_PER_DEGREE = 111.195
const CIRCLE_POINTS = 48

/** A rough area for a place with no outline, the same as the server makes */
export const circleAround = ([longitude, latitude]: LngLat, radiusKm: number): MapBoundary => {
  const height = radiusKm / KM_PER_DEGREE
  const width = height / Math.cos(latitude * Math.PI / 180)
  const points = Array.from({ length: CIRCLE_POINTS }, (_, index): LngLat => {
    const angle = 2 * Math.PI * index / CIRCLE_POINTS
    return [longitude + width * Math.cos(angle), latitude + height * Math.sin(angle)]
  })

  return [[[...points, points[0]]]]
}

/** The middle of what a map shows. Good to a few metres once it's zoomed in to a reserve */
export const centreOf = ([west, south, east, north]: MapBounds): LngLat => [(west + east) / 2, (south + north) / 2]
