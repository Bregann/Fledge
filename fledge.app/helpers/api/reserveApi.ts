import { authApiClient } from '@/helpers/api/apiClient'
import { throwIfFailed } from '@/helpers/api/apiError'
import { ASK_MAP_TIMEOUT } from '@/helpers/api/queryHelper'
import { AddReserveDto } from '@/interfaces/api/reserves/AddReserveDto'
import { AddReserveRequest } from '@/interfaces/api/reserves/AddReserveRequest'
import { UpdateReserveRequest } from '@/interfaces/api/reserves/UpdateReserveRequest'

// Quiet, because whoever asks says what went wrong

/** Changes to the reserves, which only the admin can make */
export const reserveApi = {
  addReserve: async (request: AddReserveRequest): Promise<AddReserveDto> => {
    const response = await authApiClient.post<AddReserveDto>('/api/Reserves/AddReserve', request, { timeout: ASK_MAP_TIMEOUT, isQuiet: true })
    throwIfFailed(response)
    return response.data
  },

  updateReserve: async (request: UpdateReserveRequest): Promise<void> => {
    throwIfFailed(await authApiClient.put('/api/Reserves/UpdateReserve', request, { isQuiet: true }))
  },

  deleteReserve: async (reserveId: number): Promise<void> => {
    throwIfFailed(await authApiClient.delete(`/api/Reserves/DeleteReserve/${reserveId}`, { isQuiet: true }))
  },
}
