import ReserveBirds from '@/components/birds/ReserveBirds'
import Button from '@/components/common/Button'
import StateView from '@/components/common/StateView'
import Page from '@/components/layout/Page'
import BoundaryMap from '@/components/reserves/BoundaryMap'
import ReserveDetails from '@/components/reserves/ReserveDetails'
import TripList from '@/components/trips/TripList'
import { useAuth } from '@/context/authContext'
import { queryErrorMessage } from '@/helpers/api/apiError'
import { reserveBirdsQuery, reserveQuery } from '@/helpers/api/queryHelper'
import { useReserveVisit } from '@/hooks/trips/useReserveVisit'
import { useNames } from '@/hooks/ui/useNames'
import { useQuery } from '@tanstack/react-query'
import { useLocalSearchParams, useRouter } from 'expo-router'

export default function ReserveScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const { user } = useAuth()
  const { data, error, isLoading, refetch } = useQuery(reserveQuery(Number(id)))
  const birds = useQuery(reserveBirdsQuery(Number(id)))
  const { reserveName } = useNames()
  const { found, trips, tripButtonLabel, goToTrip } = useReserveVisit(Number(id))

  return (
    <Page title={data?.name ?? reserveName(Number(id))} kind="stack">
      {isLoading && <StateView kind="loading" />}
      {error && !data && <StateView kind="error" message={queryErrorMessage(error)} onRetry={refetch} />}
      {data && (
        <>
          <Button label={tripButtonLabel} variant="primary" size="large" onPress={goToTrip} />
          <Button label="What's that bird?" onPress={() => router.push({ pathname: '/identify/[reserve]', params: { reserve: id } })} />
          <ReserveBirds
            list={birds.data}
            found={found}
            error={birds.error && queryErrorMessage(birds.error)}
            onRetry={birds.refetch}
            onSelect={(bird) => router.push({ pathname: '/bird/[code]', params: { code: bird.code, reserve: id } })}
          />
          <TripList trips={trips} onSelect={(trip) => router.push({ pathname: '/trip/[id]', params: { id: trip.id } })} />
          <BoundaryMap name={data.name} boundary={data.boundary} />
          <ReserveDetails reserve={data} onEdit={user?.isAdmin ? () => router.push({ pathname: '/reserve/edit', params: { id } }) : undefined} />
        </>
      )}
    </Page>
  )
}
