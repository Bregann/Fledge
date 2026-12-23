import { useTrips } from '@/context/tripContext'
import { addToCount, forgetUnsure, saveUnsure, settleUnsure } from '@/helpers/trips/tripChanges'
import { notificationHelper } from '@/helpers/ui/notificationHelper'
import { useNames } from '@/hooks/ui/useNames'
import { Noticed } from '@/interfaces/Noticed'
import { TripDto } from '@/interfaces/api/trips/TripDto'
import { useRouter } from 'expo-router'

/**
 * Working out a bird for a trip, over a few pages. `unsureId` is one they saved for later. With no trip, it's only
 * looking things up
 */
export function useIdentifying(tripId: string | undefined, unsureId: string | undefined) {
  const router = useRouter()
  const { trips, openTrip, changeOpenTrip, changeTrip } = useTrips()
  const { birdName } = useNames()
  const trip = trips.find((existing) => existing.id === tripId) ?? null
  const unsure = trip?.unsure.find((existing) => existing.id === unsureId) ?? null

  const finish = (change: (_trip: TripDto) => TripDto, message: string) => {
    if (trip === null) {
      return
    }

    if (openTrip?.id === trip.id) {
      changeOpenTrip(change)
      router.dismissTo('/trip')
    } else {
      changeTrip(change(trip))
      router.dismissTo({ pathname: '/trip/[id]', params: { id: trip.id } })
    }

    notificationHelper.success(message)
  }

  return {
    trip,
    unsure,
    pick: (code: string) => finish((current) => unsure ? settleUnsure(current, unsure.id, code) : addToCount(current, code, 1), `${birdName(code)} added`),
    saveForLater: (noticed: Noticed, candidates: string[]) => finish((current) => saveUnsure(current, noticed, candidates, unsure?.id), 'Saved for later'),
    forget: () => finish((current) => unsure ? forgetUnsure(current, unsure.id) : current, 'Taken off your trip'),
  }
}
