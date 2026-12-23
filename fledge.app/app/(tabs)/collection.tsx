import LifeList from '@/components/collection/LifeList'
import ReserveCollections from '@/components/collection/ReserveCollections'
import Button from '@/components/common/Button'
import SegmentedControl from '@/components/common/SegmentedControl'
import StateView from '@/components/common/StateView'
import Page from '@/components/layout/Page'
import SendStatus from '@/components/trips/SendStatus'
import { useTrips } from '@/context/tripContext'
import { queryErrorMessage } from '@/helpers/api/apiError'
import { countMethod, makeLifeList } from '@/helpers/trips/collectionHelper'
import { listReserveCollections } from '@/helpers/trips/reserveCollectionHelper'
import { useNames } from '@/hooks/ui/useNames'
import { useRouter } from 'expo-router'
import { useMemo, useState } from 'react'

export default function CollectionScreen() {
  const router = useRouter()
  const { trips, reserves, isComplete, error, retry, waitingCount, isCutOff, problem } = useTrips()
  const { birdName, reserveName } = useNames()
  const [view, setView] = useState<'birds' | 'reserves'>('birds')
  const birds = useMemo(() => makeLifeList(trips), [trips])
  const collections = useMemo(() => listReserveCollections(trips, reserves), [trips, reserves])

  if (trips.length === 0 && !isComplete) {
    return (
      <Page title="Collection">
        {error ? <StateView kind="error" message={queryErrorMessage(error)} onRetry={retry} /> : <StateView kind="loading" />}
      </Page>
    )
  }

  if (birds.length === 0) {
    return (
      <Page title="Collection">
        <StateView kind="empty" title="No birds yet" message="Start a trip at a reserve, and every bird you find is kept here." />
        <Button label="Go to Trip" variant="primary" size="large" onPress={() => router.navigate('/trip')} />
      </Page>
    )
  }

  return (
    <Page
      title={`${birds.length} ${birds.length === 1 ? 'bird' : 'birds'} so far`}
      subtitle={`${countMethod(birds, 'Seen')} seen, ${countMethod(birds, 'Heard')} heard`}
    >
      <SendStatus waitingCount={waitingCount} isCutOff={isCutOff} problem={problem} />
      {/* Only what's on this device, so the count could be short */}
      {!isComplete && error && <StateView kind="error" title="Your earlier trips didn't load" message={queryErrorMessage(error)} onRetry={retry} />}
      <SegmentedControl
        label="Your collection by"
        options={[{ value: 'birds', label: 'Birds' }, { value: 'reserves', label: 'Reserves' }]}
        value={view}
        onChange={setView}
      />
      {view === 'birds'
        ? <LifeList birds={birds} birdName={birdName} reserveName={reserveName} onSelect={(bird) => router.push({ pathname: '/bird/[code]', params: { code: bird.code } })} />
        : <ReserveCollections collections={collections} reserveName={reserveName} onSelect={(id) => router.push({ pathname: '/reserve/[id]', params: { id } })} />}
    </Page>
  )
}
