import BirdDetails from '@/components/birds/BirdDetails'
import BirdMonths from '@/components/birds/BirdMonths'
import BirdSightings from '@/components/birds/BirdSightings'
import StateView from '@/components/common/StateView'
import Page from '@/components/layout/Page'
import { useTrips } from '@/context/tripContext'
import { queryErrorMessage } from '@/helpers/api/apiError'
import { birdsQuery, reserveBirdsQuery, reserveQuery } from '@/helpers/api/queryHelper'
import { useNames } from '@/hooks/ui/useNames'
import { useQuery } from '@tanstack/react-query'
import { useLocalSearchParams, useRouter } from 'expo-router'

export default function BirdScreen() {
  const router = useRouter()
  const { trips } = useTrips()
  const { birdName, reserveName } = useNames()
  // The reserve it was opened from, if any
  const { code, reserve: reserveParam } = useLocalSearchParams<{ code: string, reserve?: string }>()
  const reserveId = Number(reserveParam)
  const hasReserve = reserveId > 0

  const { data, error, isLoading, refetch } = useQuery(birdsQuery())
  const bird = data?.birds.find((existing) => existing.code === code)
  const { data: reserve } = useQuery({ ...reserveQuery(reserveId), enabled: hasReserve })
  const { data: reserveBirds } = useQuery({ ...reserveBirdsQuery(reserveId), enabled: hasReserve })
  const atReserve = reserveBirds?.birds.find((existing) => existing.code === code)

  return (
    <Page title={birdName(code)} kind="stack">
      {isLoading && <StateView kind="loading" />}
      {error && !data && <StateView kind="error" message={queryErrorMessage(error)} onRetry={refetch} />}
      {data && !bird && <StateView kind="empty" title="That bird isn't in Fledge" />}
      {bird && <BirdDetails bird={bird} />}
      {bird && <BirdSightings code={code} trips={trips} reserveName={reserveName} onSelect={(trip) => router.push({ pathname: '/trip/[id]', params: { id: trip.id } })} />}
      {bird && reserve && atReserve && (
        <BirdMonths reserveName={reserve.name} monthlyFrequency={atReserve.monthlyFrequency} isSensitive={bird.isSensitive} />
      )}
    </Page>
  )
}
