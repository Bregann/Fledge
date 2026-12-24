import { tripsQuery } from '@/helpers/api/queryHelper'
import { tripApi } from '@/helpers/api/tripApi'
import { photoAddresses } from '@/helpers/photos/photoAddresses'
import { isAnythingToSend } from '@/helpers/trips/deviceTrips'
import { sendWaitingTrips } from '@/helpers/trips/tripSender'
import { TripStore } from '@/helpers/trips/tripStore'
import { DeviceTrips } from '@/interfaces/DeviceTrips'
import { PhotoFiles } from '@/interfaces/PhotoFiles'
import { GetTripsDto } from '@/interfaces/api/trips/GetTripsDto'
import { useOnComeback } from '@/hooks/ui/useOnComeback'
import { useQueryClient } from '@tanstack/react-query'
import { Image } from 'expo-image'
import { useEffect, useRef, useState } from 'react'

// Long enough to send a run of ticks together
const SEND_AFTER = 2000
const TRY_AGAIN_AFTER = 30000

/** Sends the trips and photos waiting on this device whenever it can. Says whether the last try didn't get through */
export function useTripSending(username: string | null, store: TripStore | null, files: PhotoFiles | null, device: DeviceTrips | null): { isCutOff: boolean } {
  const queryClient = useQueryClient()
  const isSending = useRef(false)
  const signedInAs = useRef(username)
  const [isCutOff, setIsCutOff] = useState(false)
  // Goes up when it's time to look again: after each try, and when the signal or the app comes back
  const [round, setRound] = useState(0)
  const [hurry, setHurry] = useState(false)
  const isWaiting = device !== null && isAnythingToSend(device)

  useEffect(() => {
    signedInAs.current = username
  }, [username])

  useEffect(() => {
    if (username === null || store === null || files === null || !isWaiting) {
      return
    }

    const { queryKey } = tripsQuery(username)

    // The server's list is changed here rather than fetched again, which on a long trip would be every few seconds
    const changeAnswer = async (change: (_answer: GetTripsDto) => Partial<GetTripsDto>) => {
      await queryClient.cancelQueries({ queryKey })
      queryClient.setQueryData(queryKey, (current) => current && { ...current, ...change(current) })
    }

    const send = async () => {
      if (isSending.current) {
        return
      }

      isSending.current = true

      try {
        await sendWaitingTrips(store, files, tripApi, {
          onSaved: async (saved) => {
            await changeAnswer(({ trips }) => ({ trips: [...trips.filter((trip) => trip.id !== saved.id), saved] }))

            // The first trip to a reserve, or its bird list was still being made: what there is to collect there comes with
            // the server's own answer
            if (!queryClient.getQueryData(queryKey)?.reserves.some((reserve) => reserve.id === saved.reserveId && reserve.regulars.length > 0)) {
              await queryClient.refetchQueries({ queryKey })
            }
          },
          onDeleted: (id) => changeAnswer(({ trips }) => ({ trips: trips.filter((trip) => trip.id !== id) })),
          onPhotoSaved: (saved) => {
            // Fetched while there's signal, because the device's own copy is about to go
            void Image.prefetch(Object.values(photoAddresses(saved.key))).catch(() => {})
            return changeAnswer(({ photos }) => ({ photos: [...photos.filter((photo) => photo.id !== saved.id), saved] }))
          },
          onPhotoDeleted: (id) => changeAnswer(({ photos }) => ({ photos: photos.filter((photo) => photo.id !== id) })),
        }, () => signedInAs.current === username)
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
  }, [username, store, files, device, isWaiting, isCutOff, hurry, round, queryClient])

  // Android isn't told when it's back online, but tries again by itself
  useOnComeback(() => {
    setHurry(true)
    setRound((current) => current + 1)
  })

  return { isCutOff: isCutOff && isWaiting }
}
