import BirdDetails from '@/components/birds/BirdDetails'
import BirdMonths from '@/components/birds/BirdMonths'
import StateView from '@/components/common/StateView'
import Page from '@/components/layout/Page'
import { queryErrorMessage } from '@/helpers/api/apiError'
import { birdQuery, reserveBirdsQuery, reserveQuery } from '@/helpers/api/queryHelper'
import { useQuery } from '@tanstack/react-query'
import { useLocalSearchParams } from 'expo-router'

export default function BirdScreen() {
  // The reserve it was opened from, if any
  const { code, reserve: reserveParam } = useLocalSearchParams<{ code: string, reserve?: string }>()
  const reserveId = Number(reserveParam)
  const hasReserve = reserveId > 0

  const { data, error, isLoading, refetch } = useQuery(birdQuery(code))
  const { data: reserve } = useQuery({ ...reserveQuery(reserveId), enabled: hasReserve })
  const { data: reserveBirds } = useQuery({ ...reserveBirdsQuery(reserveId), enabled: hasReserve })
  const atReserve = reserveBirds?.birds.find((bird) => bird.code === code)

  return (
    <Page title={data?.name ?? 'Bird'} kind="stack">
      {isLoading && <StateView kind="loading" />}
      {error && <StateView kind="error" message={queryErrorMessage(error)} onRetry={refetch} />}
      {data && <BirdDetails bird={data} />}
      {data && reserve && atReserve && (
        <BirdMonths reserveName={reserve.name} monthlyFrequency={atReserve.monthlyFrequency} isSensitive={data.isSensitive} />
      )}
    </Page>
  )
}
