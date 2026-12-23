import ReserveBirds from '@/components/birds/ReserveBirds'
import StateView from '@/components/common/StateView'
import Page from '@/components/layout/Page'
import BoundaryMap from '@/components/reserves/BoundaryMap'
import ReserveDetails from '@/components/reserves/ReserveDetails'
import { queryErrorMessage } from '@/helpers/api/apiError'
import { reserveBirdsQuery, reserveQuery } from '@/helpers/api/queryHelper'
import { useQuery } from '@tanstack/react-query'
import { useLocalSearchParams, useRouter } from 'expo-router'

export default function ReserveScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const { data, error, isLoading, refetch } = useQuery(reserveQuery(Number(id)))
  const birds = useQuery(reserveBirdsQuery(Number(id)))

  return (
    <Page title={data?.name ?? 'Reserve'} kind="stack">
      {isLoading && <StateView kind="loading" />}
      {error && <StateView kind="error" message={queryErrorMessage(error)} onRetry={refetch} />}
      {data && (
        <>
          <ReserveBirds
            list={birds.data}
            error={birds.error && queryErrorMessage(birds.error)}
            onRetry={birds.refetch}
            onSelect={(bird) => router.push({ pathname: '/bird/[code]', params: { code: bird.code, reserve: id } })}
          />
          <BoundaryMap name={data.name} boundary={data.boundary} />
          <ReserveDetails reserve={data} />
        </>
      )}
    </Page>
  )
}
