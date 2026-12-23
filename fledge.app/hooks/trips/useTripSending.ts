import { tripsQuery } from '@/helpers/api/queryHelper'
import { tripApi } from '@/helpers/api/tripApi'
import { tripsToSend } from '@/helpers/trips/deviceTrips'
import { sendWaitingTrips } from '@/helpers/trips/tripSender'
import { TripStore } from '@/helpers/trips/tripStore'
import { DeviceTrips } from '@/interfaces/DeviceTrips'
import { TripDto } from '@/interfaces/api/trips/TripDto'
import { onlineManager, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { AppState } from 'react-native'

// Long enough to send a run of ticks together
const SEND_AFTER = 2000
const TRY_AGAIN_AFTER = 30000

/** Sends the trips waiting on this device whenever it can. Says whether the last try didn't get through */
export function useTripSending(username: string | null, store: TripStore | null, device: DeviceTrips | null): { isCutOff: boolean } {
  const queryClient = useQueryClient()
  const isSending = useRef(false)
  const [isCutOff, setIsCutOff] = useState(false)
  // Goes up when it's time to look again: after each try, and when the signal or the app comes back
  const [round, setRound] = useState(0)
  const [hurry, setHurry] = useState(false)
  const isWaiting = device !== null && (tripsToSend(device).length > 0 || device.deletedIds.length > 0)

  useEffect(() => {
    if (username === null || store === null || !isWaiting) {
      return
    }

    const { queryKey } = tripsQuery(username)

    // The server's list is changed here rather than fetched again, which on a long trip would be every few seconds
    const changeServerTrips = async (change: (_trips: TripDto[]) => TripDto[]) => {
      await queryClient.cancelQueries({ queryKey })
      queryClient.setQueryData(queryKey, (current) => current && { ...current, trips: change(current.trips) })
    }

    const send = async () => {
      if (isSending.current) {
        return
      }

      isSending.current = true

      try {
        await sendWaitingTrips(store, tripApi, {
          onSaved: async (saved) => {
            await changeServerTrips((trips) => [...trips.filter((trip) => trip.id !== saved.id), saved])

            // The first trip to a reserve, or its bird list was still being made: what there is to collect there comes with
            // the server's own answer
            if (!queryClient.getQueryData(queryKey)?.reserves.some((reserve) => reserve.id === saved.reserveId && reserve.regulars.length > 0)) {
              await queryClient.refetchQueries({ queryKey })
            }
          },
          onDeleted: (id) => changeServerTrips((trips) => trips.filter((trip) => trip.id !== id)),
        })
        setIsCutOff(false)
      } catch {
        setIsCutOff(true)
      } finally {
        isSending.current = false
        setHurry(false)
        setRound((current) => current + 1)
      }
    }

    const timer = setTimeout(send, isCutOff && !hurry ? TRY_AGAIN_AFTER : SEND_AFTER)
    return () => clearTimeout(timer)
  }, [username, store, device, isWaiting, isCutOff, hurry, round, queryClient])

  useEffect(() => {
    const lookAgain = () => {
      setHurry(true)
      setRound((current) => current + 1)
    }

    // Only the web says when it's back online; Android tries again by itself, and when the app's opened
    const stopWatching = onlineManager.subscribe((isOnline) => isOnline && lookAgain())
    const subscription = AppState.addEventListener('change', (state) => state === 'active' && lookAgain())

    return () => {
      stopWatching()
      subscription.remove()
    }
  }, [])

  return { isCutOff: isCutOff && isWaiting }
}
