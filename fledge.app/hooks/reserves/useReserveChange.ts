import { QueryKeys } from '@/helpers/api/QueryKeys'
import { queryErrorMessage } from '@/helpers/api/apiError'
import { notificationHelper } from '@/helpers/ui/notificationHelper'
import { useMutation, useQueryClient } from '@tanstack/react-query'

/** Adds, changes or removes a reserve, then brings the map up to date. Says so if it can't */
export function useReserveChange<TRequest, TAnswer>(change: (_request: TRequest) => Promise<TAnswer>, onDone: (_answer: TAnswer) => void) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: change,
    // Trying says more than waiting for a browser that thinks it's offline
    networkMode: 'always',
    onSuccess: (answer) => {
      void queryClient.invalidateQueries({ queryKey: [QueryKeys.Reserves] })
      void queryClient.invalidateQueries({ queryKey: [QueryKeys.Reserve] })
      void queryClient.invalidateQueries({ queryKey: [QueryKeys.ReserveAreas] })
      onDone(answer)
    },
    onError: (error) => notificationHelper.error(queryErrorMessage(error)),
  })
}
