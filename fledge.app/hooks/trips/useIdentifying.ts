import { useTrips } from '@/context/tripContext'
import { measureFind } from '@/helpers/game/findHelper'
import { addToCount, forgetUnsure, saveUnsure, settleUnsure } from '@/helpers/trips/tripChanges'
import { notificationHelper } from '@/helpers/ui/notificationHelper'
import { useCollected } from '@/hooks/game/useCollected'
import { useChangeTrip } from '@/hooks/trips/useChangeTrip'
import { useNames } from '@/hooks/ui/useNames'
import { Noticed } from '@/interfaces/Noticed'
import { useRouter } from 'expo-router'

/**
 * Working out a bird for a trip, over a few pages. `unsureId` is one they saved for later. With no trip, it's only
 * looking things up
 */
export function useIdentifying(tripId: string | undefined, unsureId: string | undefined) {
  const router = useRouter()
  const { trips } = useTrips()
  const { birdName } = useNames()
  const trip = trips.find((existing) => existing.id === tripId) ?? null
  const unsure = trip?.unsure.find((existing) => existing.id === unsureId) ?? null
  const collected = useCollected(trip?.reserveId)
  const { isOpen, change } = useChangeTrip(trip)

  const backToTrip = () => {
    if (isOpen) {
      router.dismissTo('/trip')
    } else if (trip !== null) {
      router.dismissTo({ pathname: '/trip/[id]', params: { id: trip.id } })
    }
  }

  const pick = (code: string) => {
    if (trip === null) {
      return
    }

    const add = (current: typeof trip) => unsure ? settleUnsure(current, unsure.id, code) : addToCount(current, code, 1)
    change(add)
    backToTrip()

    // Working out a new bird is worth stopping for
    if (measureFind(add(trip), code, collected).isNewHere) {
      router.push({ pathname: '/found', params: { trip: trip.id, bird: code } })
    } else {
      notificationHelper.success(`${birdName(code)} added`)
    }
  }

  return {
    trip,
    unsure,
    pick,
    saveForLater: (noticed: Noticed, candidates: string[]) => {
      change((current) => saveUnsure(current, noticed, candidates, unsure?.id))
      backToTrip()
      notificationHelper.success('Saved for later')
    },
    forget: () => {
      change((current) => unsure ? forgetUnsure(current, unsure.id) : current)
      backToTrip()
      notificationHelper.success('Taken off your trip')
    },
  }
}
