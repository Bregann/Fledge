import { useTrips } from '@/context/tripContext'
import { FoundBirds, findBirds } from '@/helpers/trips/collectionHelper'
import { useMemo } from 'react'

/** The birds they've found at a reserve, or anywhere if there isn't one */
export function useFoundAt(reserveId: number | undefined): FoundBirds {
  const { trips, photos } = useTrips()
  return useMemo(() => findBirds(reserveId === undefined ? trips : trips.filter((trip) => trip.reserveId === reserveId), photos), [trips, photos, reserveId])
}
