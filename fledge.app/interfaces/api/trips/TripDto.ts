import { TripSightingDto } from '@/interfaces/api/trips/TripSightingDto'
import { UnsureSightingDto } from '@/interfaces/api/trips/UnsureSightingDto'

/** A visit to a reserve. The whole thing is sent each time it changes, so this is also what SaveTrip takes */
export interface TripDto {
  /** Made on the device */
  id: string
  reserveId: number
  startedAt: string
  /** Null while it's under way */
  endedAt: string | null
  notes: string
  /** The latest change is the one kept */
  changedAt: string
  sightings: TripSightingDto[]
  unsure: UnsureSightingDto[]
}
