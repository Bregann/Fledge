import { useAuth } from '@/context/authContext'
import { QueryKeys } from '@/helpers/api/QueryKeys'
import { birdsQuery, tripsQuery } from '@/helpers/api/queryHelper'
import { closeTrip, deleteTrip, findOpenTrip, mergeTrips, openTrip, putTrip } from '@/helpers/trips/deviceTrips'
import { newTrip } from '@/helpers/trips/tripChanges'
import { useDeviceTrips } from '@/hooks/trips/useDeviceTrips'
import { useTripSending } from '@/hooks/trips/useTripSending'
import { TripDto } from '@/interfaces/api/trips/TripDto'
import { VisitedReserveDto } from '@/interfaces/api/trips/VisitedReserveDto'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { createContext, useContext, useEffect, useMemo } from 'react'
import { AppState } from 'react-native'

interface TripContextType {
  /** Everything they've found, on the server or still on this device. The latest trip first */
  trips: TripDto[]
  /** The reserves they've been to, from the server */
  reserves: VisitedReserveDto[]
  /** False until the server's trips have been seen at least once on this device, so a count could be short */
  isComplete: boolean
  error: Error | null
  retry: () => void
  /** The trip on the Trip tab, if there is one */
  openTrip: TripDto | null
  /** Trips on this device that the server hasn't got yet */
  waitingCount: number
  /** The last try at sending didn't get through */
  isCutOff: boolean
  /** Why the server wouldn't take a trip */
  problem: string | null
  /** Does nothing if there's one already */
  startTrip: (_reserveId: number) => void
  changeOpenTrip: (_change: (_trip: TripDto) => TripDto) => void
  changeTrip: (_trip: TripDto) => void
  /** Puts a finished trip back on the Trip tab */
  reopenTrip: (_trip: TripDto) => void
  closeOpenTrip: () => void
  removeTrip: (_id: string) => void
}

interface TripProviderProps {
  children: React.ReactNode
}

const TripContext = createContext<TripContextType | undefined>(undefined)

const NO_TRIPS: TripDto[] = []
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
  const { isCutOff } = useTripSending(username, store, device)
  const { data, error, refetch } = useQuery({ ...tripsQuery(username ?? ''), enabled: username !== null })

  // Every bird's name, fetched before it's needed somewhere with no signal
  useQuery({ ...birdsQuery(), enabled: username !== null })

  // Trips made on another device
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => state === 'active' && void queryClient.invalidateQueries({ queryKey: [QueryKeys.Trips] }))
    return () => subscription.remove()
  }, [queryClient])

  const value = useMemo<TripContextType>(() => ({
    trips: device === null ? NO_TRIPS : mergeTrips(data?.trips ?? NO_TRIPS, device),
    reserves: data?.reserves ?? NO_RESERVES,
    isComplete: device !== null && data !== undefined,
    error,
    retry: () => void refetch(),
    openTrip: device && findOpenTrip(device),
    waitingCount: device === null ? 0 : device.trips.filter((entry) => !entry.isSent).length + device.deletedIds.length,
    isCutOff,
    problem: device?.trips.find((entry) => entry.problem !== null)?.problem ?? null,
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
  }), [data, device, error, isCutOff, refetch, store])

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>
}

export function useTrips(): TripContextType {
  const context = useContext(TripContext)

  if (!context) {
    throw new Error('useTrips must be used within TripProvider')
  }

  return context
}
