import { QueryKeys } from '@/helpers/api/QueryKeys'
import { authApiClient } from '@/helpers/api/apiClient'
import { throwIfFailed } from '@/helpers/api/apiError'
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
