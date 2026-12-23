import { useTrips } from '@/context/tripContext'
import { findBirds } from '@/helpers/trips/collectionHelper'
import { useNames } from '@/hooks/ui/useNames'
import { useRouter } from 'expo-router'
import { useMemo } from 'react'

/** What they've done at one reserve, and its button to start a trip, or get back to the one that's open */
export function useReserveVisit(reserveId: number) {
  const { trips, photos, openTrip, startTrip } = useTrips()
  const { reserveName } = useNames()
  const router = useRouter()
  const visits = useMemo(() => trips.filter((trip) => trip.reserveId === reserveId), [trips, reserveId])
  const found = useMemo(() => findBirds(visits, photos), [visits, photos])

  const openTripLabel = openTrip?.reserveId === reserveId ? 'Back to your trip' : `Back to your trip at ${openTrip && reserveName(openTrip.reserveId)}`

  return {
    trips: visits,
    found,
    tripButtonLabel: openTrip === null ? 'Start a trip' : openTripLabel,
    goToTrip: () => {
      if (openTrip === null) {
        startTrip(reserveId)
      }

      router.navigate('/trip')
    },
  }
}
