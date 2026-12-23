import { useTrips } from '@/context/tripContext'
import { TripDto } from '@/interfaces/api/trips/TripDto'

/** Changes a trip, whether it's the one on the Trip tab or an earlier one */
export function useChangeTrip(trip: TripDto | null | undefined) {
  const { openTrip, changeOpenTrip, changeTrip } = useTrips()
  const isOpen = trip !== null && trip !== undefined && openTrip?.id === trip.id

  return {
    isOpen,
    change: (make: (_trip: TripDto) => TripDto) => {
      if (isOpen) {
        changeOpenTrip(make)
      } else if (trip) {
        changeTrip(make(trip))
      }
    },
  }
}
