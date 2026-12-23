import StateView from '@/components/common/StateView'
import Page from '@/components/layout/Page'
import BoundaryMap from '@/components/reserves/BoundaryMap'
import ReserveDetails from '@/components/reserves/ReserveDetails'
import { queryErrorMessage } from '@/helpers/api/apiError'
import { reserveQuery } from '@/helpers/api/queryHelper'
import { useQuery } from '@tanstack/react-query'
import { useLocalSearchParams } from 'expo-router'

export default function ReserveScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data, error, isLoading, refetch } = useQuery(reserveQuery(Number(id)))

  return (
    <Page title={data?.name ?? 'Reserve'} kind="stack">
      {isLoading && <StateView kind="loading" />}
      {error && <StateView kind="error" message={queryErrorMessage(error)} onRetry={refetch} />}
      {data && (
        <>
          <BoundaryMap name={data.name} boundary={data.boundary} />
          <ReserveDetails reserve={data} />
        </>
      )}
    </Page>
  )
}
