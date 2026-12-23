import { TripPhoto } from '@/interfaces/TripPhoto'
import { SightingMethod } from '@/interfaces/api/trips/TripSightingDto'

/** What a found bird's card shows, from least to most */
export type FoundState = SightingMethod | 'Photographed'

/** A bird's card: the best it's been found, and where and when that first happened */
export interface FoundBird {
  code: string
  state: FoundState
  foundAt: string
  reserveId: number
  /** Their own photo of it, once they have one */
  photo: TripPhoto | null
}
