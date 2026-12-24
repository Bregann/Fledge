import { QueryKeys } from '@/helpers/api/QueryKeys'
import { authApiClient } from '@/helpers/api/apiClient'
import { throwIfFailed } from '@/helpers/api/apiError'
import { GetBirdDatasetsDto } from '@/interfaces/api/birds/GetBirdDatasetsDto'
import { GetBirdsDto } from '@/interfaces/api/birds/GetBirdsDto'
import { GetReserveBirdsDto } from '@/interfaces/api/birds/GetReserveBirdsDto'
import { FindReserveAreasDto } from '@/interfaces/api/reserves/FindReserveAreasDto'
import { GetReserveDto } from '@/interfaces/api/reserves/GetReserveDto'
import { GetReservesDto } from '@/interfaces/api/reserves/GetReservesDto'
import { GetTripsDto } from '@/interfaces/api/trips/GetTripsDto'
import { SoundModelDto } from '@/interfaces/api/sounds/SoundModelDto'
import { LngLat } from '@/interfaces/Map'
import { queryOptions } from '@tanstack/react-query'
import { AxiosRequestConfig } from 'axios'

/** Quiet, because a screen with nothing to show says so itself, and one with a copy from earlier is still useful */
const getData = async <T>(url: string, options?: AxiosRequestConfig): Promise<T> => {
  const response = await authApiClient.get<T>(url, { isQuiet: true, ...options })
  throwIfFailed(response)
  return response.data
}

// ── Reserves ──
// Their boundaries are refreshed once a month, so an hour old is fresh

const RESERVES_STALE_TIME = 60 * 60 * 1000

export const reservesQuery = () => queryOptions({
  queryKey: [QueryKeys.Reserves],
  queryFn: () => getData<GetReservesDto>('/api/Reserves/GetReserves'),
  staleTime: RESERVES_STALE_TIME,
})

export const reserveQuery = (reserveId: number) => queryOptions({
  queryKey: [QueryKeys.Reserve, reserveId],
  queryFn: () => getData<GetReserveDto>(`/api/Reserves/GetReserve/${reserveId}`),
  staleTime: RESERVES_STALE_TIME,
})

/** The server asks OpenStreetMap, which can be slow */
export const ASK_MAP_TIMEOUT = 60 * 1000

/** What OpenStreetMap has around a place, to choose a new reserve's outline from */
export const reserveAreasQuery = ([longitude, latitude]: LngLat) => queryOptions({
  queryKey: [QueryKeys.ReserveAreas, longitude, latitude],
  queryFn: () => getData<FindReserveAreasDto>('/api/Reserves/FindReserveAreas', { params: { longitude, latitude }, timeout: ASK_MAP_TIMEOUT }),
  staleTime: RESERVES_STALE_TIME,
  // A busy server is best left alone. They can ask again themselves
  retry: false,
})

// ── Birds ──
// The lists are remade once a month too

const BIRDS_STALE_TIME = 60 * 60 * 1000

/** How often to ask for a list the server is still making */
const MAKING_LIST_INTERVAL = 4000

export const reserveBirdsQuery = (reserveId: number) => queryOptions({
  queryKey: [QueryKeys.ReserveBirds, reserveId],
  queryFn: () => getData<GetReserveBirdsDto>(`/api/Birds/GetReserveBirds/${reserveId}`),
  staleTime: ({ state }) => state.data?.isReady ? BIRDS_STALE_TIME : 0,
  refetchInterval: ({ state }) => state.data?.isReady === false ? MAKING_LIST_INTERVAL : false,
})

/** Every bird and how to know it, in one go, so any of them can be looked up with no signal */
export const birdsQuery = () => queryOptions({
  queryKey: [QueryKeys.Birds],
  queryFn: () => getData<GetBirdsDto>('/api/Birds/GetBirds'),
  staleTime: BIRDS_STALE_TIME,
})

export const birdDatasetsQuery = () => queryOptions({
  queryKey: [QueryKeys.BirdDatasets],
  queryFn: () => getData<GetBirdDatasetsDto>('/api/Birds/GetBirdDatasets'),
  staleTime: BIRDS_STALE_TIME,
})

// ── Sounds ──

/** Which listening model the server has. It only changes with a new version of Fledge */
export const soundModelQuery = () => queryOptions({
  queryKey: [QueryKeys.SoundModel],
  queryFn: () => getData<SoundModelDto>('/api/Sounds/GetSoundModel'),
  staleTime: BIRDS_STALE_TIME,
})

// ── Trips ──
// Use these through useTrips, which adds the trips that are still on the device

/** By username, so a copy kept on the device can never be shown to someone else */
export const tripsQuery = (username: string) => queryOptions({
  queryKey: [QueryKeys.Trips, username],
  queryFn: () => getData<GetTripsDto>('/api/Trips/GetTrips'),
  // Asked for each time the app's opened, in case another device has added some
  staleTime: 0,
})
