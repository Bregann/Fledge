import { useTrips } from '@/context/tripContext'
import { measureFind } from '@/helpers/game/findHelper'
import { addToCount, countOf, forgetUnsure, saveUnsure, settleUnsure } from '@/helpers/trips/tripChanges'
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
  const { trips, addPhoto } = useTrips()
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

  /** `photo` is the address of one made by preparePhoto, to keep with it */
  const pick = async (code: string, photo?: string) => {
    if (trip === null) {
      return
    }

    const add = (current: typeof trip) => unsure ? settleUnsure(current, unsure.id, code) : addToCount(current, code, 1)

    // A photo of a bird that's been counted isn't one more of them
    if (photo === undefined || unsure !== null || countOf(trip, code) === 0) {
      change(add)
    }

    if (photo !== undefined) {
      try {
        await addPhoto(trip, code, photo)
      } catch {
        notificationHelper.error("This device couldn't keep the photo. It may be full")
      }
    }

    backToTrip()

    // Working out a new bird is worth stopping for, once
    if (countOf(trip, code) === 0 && measureFind(add(trip), code, collected).isNewHere) {
      router.push({ pathname: '/found', params: { trip: trip.id, bird: code } })
    } else {
      notificationHelper.success(`${photo === undefined ? birdName(code) : `Photo of ${birdName(code)}`} added`)
    }
  }

  return {
    trip,
    unsure,
    pick,
    backToTrip,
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
