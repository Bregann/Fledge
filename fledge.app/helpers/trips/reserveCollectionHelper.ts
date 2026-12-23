import { CollectionProgress, findBirds, measureProgress } from '@/helpers/trips/collectionHelper'
import { TripPhoto } from '@/interfaces/TripPhoto'
import { TripDto } from '@/interfaces/api/trips/TripDto'
import { VisitedReserveDto } from '@/interfaces/api/trips/VisitedReserveDto'

export interface ReserveCollection {
  reserveId: number
  progress: CollectionProgress
  tripCount: number
}

/** How far they've got at each reserve they've been to, the fullest first */
export const listReserveCollections = (trips: TripDto[], photos: TripPhoto[], reserves: VisitedReserveDto[]): ReserveCollection[] => {
  const byReserve = new Map<number, TripDto[]>()
  trips.forEach((trip) => byReserve.set(trip.reserveId, [...byReserve.get(trip.reserveId) ?? [], trip]))

  return [...byReserve]
    .map(([reserveId, reserveTrips]) => ({
      reserveId,
      progress: measureProgress(findBirds(reserveTrips, photos), reserves.find((reserve) => reserve.id === reserveId)?.regulars ?? []),
      tripCount: reserveTrips.length,
    }))
    .sort((a, b) => b.progress.found - a.progress.found)
}
