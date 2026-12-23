import { LngLat } from '@/interfaces/Map'

const EARTH_RADIUS_MILES = 3958.8

const toRadians = (degrees: number) => degrees * Math.PI / 180

/** In a straight line (haversine) */
export const milesBetween = ([longitudeA, latitudeA]: LngLat, [longitudeB, latitudeB]: LngLat): number => {
  const a = Math.sin(toRadians(latitudeB - latitudeA) / 2) ** 2
    + Math.cos(toRadians(latitudeA)) * Math.cos(toRadians(latitudeB)) * Math.sin(toRadians(longitudeB - longitudeA) / 2) ** 2

  return 2 * EARTH_RADIUS_MILES * Math.asin(Math.sqrt(a))
}

/** "3.2 miles", "48 miles" */
export const formatMiles = (miles: number): string => {
  const rounded = miles < 10 ? Number(miles.toFixed(1)) : Math.round(miles)
  return `${rounded} ${rounded === 1 ? 'mile' : 'miles'}`
}
