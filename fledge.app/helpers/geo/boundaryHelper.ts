import { MapBoundary, MapBounds } from '@/interfaces/Map'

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
