import { QueryKeys } from '@/helpers/api/QueryKeys'
import { authApiClient } from '@/helpers/api/apiClient'
import { throwIfFailed } from '@/helpers/api/apiError'
import { GetBirdDatasetsDto } from '@/interfaces/api/birds/GetBirdDatasetsDto'
import { GetBirdDto } from '@/interfaces/api/birds/GetBirdDto'
import { GetReserveBirdsDto } from '@/interfaces/api/birds/GetReserveBirdsDto'
import { GetReserveDto } from '@/interfaces/api/reserves/GetReserveDto'
import { GetReservesDto } from '@/interfaces/api/reserves/GetReservesDto'
import { queryOptions } from '@tanstack/react-query'

const getData = async <T>(url: string): Promise<T> => {
  const response = await authApiClient.get<T>(url)
  throwIfFailed(response)
  return response.data
}

// ── Reserves ──
// They're imported once a month, so an hour old is fresh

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

export const birdQuery = (code: string) => queryOptions({
  queryKey: [QueryKeys.Bird, code],
  queryFn: () => getData<GetBirdDto>(`/api/Birds/GetBird/${encodeURIComponent(code)}`),
  staleTime: BIRDS_STALE_TIME,
})

export const birdDatasetsQuery = () => queryOptions({
  queryKey: [QueryKeys.BirdDatasets],
  queryFn: () => getData<GetBirdDatasetsDto>('/api/Birds/GetBirdDatasets'),
  staleTime: BIRDS_STALE_TIME,
})
