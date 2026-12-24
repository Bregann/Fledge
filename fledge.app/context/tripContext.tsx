import { useAuth } from '@/context/authContext'
import { QueryKeys } from '@/helpers/api/QueryKeys'
import { birdsQuery, tripsQuery } from '@/helpers/api/queryHelper'
import { photoAddresses } from '@/helpers/photos/photoAddresses'
import { closeTrip, countWaiting, deletePhoto, deleteTrip, findOpenTrip, findProblem, mergePhotos, mergeTrips, openTrip, putPhoto, putTrip } from '@/helpers/trips/deviceTrips'
import { newId } from '@/helpers/trips/newId'
import { markPhotographed, newTrip } from '@/helpers/trips/tripChanges'
import { useDevicePhotos } from '@/hooks/trips/useDevicePhotos'
import { useDeviceTrips } from '@/hooks/trips/useDeviceTrips'
import { useTripSending } from '@/hooks/trips/useTripSending'
import { TripPhoto } from '@/interfaces/TripPhoto'
import { PhotoDto } from '@/interfaces/api/photos/PhotoDto'
import { TripDto } from '@/interfaces/api/trips/TripDto'
import { VisitedReserveDto } from '@/interfaces/api/trips/VisitedReserveDto'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { createContext, useContext, useEffect, useMemo } from 'react'
import { AppState } from 'react-native'

interface TripContextType {
  /** Everything they've found, on the server or still on this device. The latest trip first */
  trips: TripDto[]
  /** Their own photos of birds they've found, the latest first */
  photos: TripPhoto[]
  /** The reserves they've been to, from the server */
  reserves: VisitedReserveDto[]
  /** False until the server's trips have been seen at least once on this device, so a count could be short */
  isComplete: boolean
  error: Error | null
  retry: () => void
  /** The trip on the Trip tab, if there is one */
  openTrip: TripDto | null
  /** Changes on this device that the server hasn't got yet */
  waitingCount: number
  /** The last try at sending didn't get through */
  isCutOff: boolean
  /** Why the server wouldn't take a trip or a photo */
  problem: string | null
  /** Does nothing if there's one already */
  startTrip: (_reserveId: number) => void
  changeOpenTrip: (_change: (_trip: TripDto) => TripDto) => void
  changeTrip: (_trip: TripDto) => void
  /** Puts a finished trip back on the Trip tab */
  reopenTrip: (_trip: TripDto) => void
  closeOpenTrip: () => void
  removeTrip: (_id: string) => void
  /** Keeps a photo made by preparePhoto, and ticks its bird if it isn't already. Rejects if this device can't keep it */
  addPhoto: (_trip: TripDto, _code: string, _uri: string) => Promise<void>
  removePhoto: (_id: string) => void
}

interface TripProviderProps {
  children: React.ReactNode
}

const TripContext = createContext<TripContextType | undefined>(undefined)

const NO_TRIPS: TripDto[] = []
const NO_PHOTOS: PhotoDto[] = []
const NO_RESERVES: VisitedReserveDto[] = []

/**
 * Trips and what was found on them. Every change is saved on the device first and sent when it can be, so a trip works the
 * same with no signal
 */
export function TripProvider({ children }: TripProviderProps) {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const username = user?.username ?? null
  const { store, device } = useDeviceTrips(username)
  const { files, uris } = useDevicePhotos(username, store, device)
  const { isCutOff } = useTripSending(username, store, files, device)
  const { data, error, refetch } = useQuery({ ...tripsQuery(username ?? ''), enabled: username !== null })

  // Every bird's name, fetched before it's needed somewhere with no signal
  useQuery({ ...birdsQuery(), enabled: username !== null })

  // Trips made on another device
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => state === 'active' && void queryClient.invalidateQueries({ queryKey: [QueryKeys.Trips] }))
    return () => subscription.remove()
  }, [queryClient])

  const trips = useMemo(() => device === null ? NO_TRIPS : mergeTrips(data?.trips ?? NO_TRIPS, device), [data, device])
  const photos = useMemo(() => device === null ? [] : mergePhotos(data?.photos ?? NO_PHOTOS, device, trips, photoAddresses, uris), [data, device, trips, uris])

  const value = useMemo<TripContextType>(() => ({
    trips,
    photos,
    reserves: data?.reserves ?? NO_RESERVES,
    isComplete: device !== null && data !== undefined,
    error,
    retry: () => void refetch(),
    openTrip: device && findOpenTrip(device),
    waitingCount: device === null ? 0 : countWaiting(device),
    isCutOff,
    problem: device && findProblem(device),
    startTrip: (reserveId) => {
      const trip = newTrip(reserveId)
      void store?.update((current) => findOpenTrip(current) === null ? openTrip(putTrip(current, trip), trip) : current)
    },
    changeOpenTrip: (change) => {
      void store?.update((current) => {
        const trip = findOpenTrip(current)
        return trip === null ? current : putTrip(current, change(trip))
      })
    },
    changeTrip: (trip) => void store?.update((current) => putTrip(current, trip)),
    reopenTrip: (trip) => void store?.update((current) => openTrip(current, trip)),
    closeOpenTrip: () => void store?.update(closeTrip),
    removeTrip: (id) => void store?.update((current) => deleteTrip(current, id)),
    addPhoto: async (trip, code, uri) => {
      const id = newId()
      await files?.save(id, uri)
      await store?.update((current) => {
        // The trip could have changed while the photo was being copied
        const latest = current.trips.find((entry) => entry.trip.id === trip.id)?.trip ?? trip
        const ticked = markPhotographed(latest, code)
        return putPhoto(ticked === latest ? current : putTrip(current, ticked), { id, tripId: trip.id, code, addedAt: new Date().toISOString(), problem: null })
      })
    },
    removePhoto: (id) => void store?.update((current) => deletePhoto(current, id)),
  }), [trips, photos, data, device, error, files, isCutOff, refetch, store])

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>
}

export function useTrips(): TripContextType {
  const context = useContext(TripContext)

  if (!context) {
    throw new Error('useTrips must be used within TripProvider')
  }

  return context
}
