import { SightingMethod } from '@/interfaces/api/trips/TripSightingDto'

/** A bird's card: the best it's been found, and where and when that first happened */
export interface FoundBird {
  code: string
  method: SightingMethod
  foundAt: string
  reserveId: number
}
