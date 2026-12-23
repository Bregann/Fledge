import { TripDto } from '@/interfaces/api/trips/TripDto'
import { VisitedReserveDto } from '@/interfaces/api/trips/VisitedReserveDto'

export interface GetTripsDto {
  /** The latest first */
  trips: TripDto[]
  reserves: VisitedReserveDto[]
}
