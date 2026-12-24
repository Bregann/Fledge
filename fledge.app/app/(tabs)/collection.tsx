import LifeList from '@/components/collection/LifeList'
import ReserveCollections from '@/components/collection/ReserveCollections'
import StatsSummary from '@/components/collection/StatsSummary'
import Button from '@/components/common/Button'
import SegmentedControl from '@/components/common/SegmentedControl'
import StateView from '@/components/common/StateView'
import SetList from '@/components/game/SetList'
import Page from '@/components/layout/Page'
import PhotoGrid from '@/components/photos/PhotoGrid'
import SendStatus from '@/components/trips/SendStatus'
import { useTrips } from '@/context/tripContext'
import { queryErrorMessage } from '@/helpers/api/apiError'
import { isInSeason, measureSet } from '@/helpers/game/seasonalSetHelper'
import { countState, makeLifeList } from '@/helpers/trips/collectionHelper'
import { listReserveCollections } from '@/helpers/trips/reserveCollectionHelper'
import { useCollected } from '@/hooks/game/useCollected'
import { useNames } from '@/hooks/ui/useNames'
import { FoundBird } from '@/interfaces/FoundBird'
import { SeasonalSetDto } from '@/interfaces/api/birds/SeasonalSetDto'
import { useRouter } from 'expo-router'
import { useMemo, useState } from 'react'

/** e.g. "14 photographed, 33 seen, 5 heard" */
const describeStates = (birds: FoundBird[]): string => (['Photographed', 'Seen', 'Heard'] as const)
  .map((state) => ({ state, count: countState(birds, state) }))
  .filter(({ count }) => count > 0)
  .map(({ state, count }) => `${count} ${state.toLowerCase()}`)
  .join(', ')

export default function CollectionScreen() {
  const router = useRouter()
  const { trips, photos, reserves, isComplete, error, retry, waitingCount, isCutOff, problem } = useTrips()
  const { birdName, reserveName } = useNames()
  const [view, setView] = useState<'birds' | 'reserves' | 'sets' | 'photos' | 'stats'>('birds')
  const birds = useMemo(() => makeLifeList(trips, photos), [trips, photos])
  const { sets } = useCollected(undefined)
  const setProgress = useMemo(() => sets.map((set) => measureSet(set, trips, photos)), [sets, trips, photos])
  const openSet = (set: SeasonalSetDto) => router.push({ pathname: '/set/[code]', params: { code: set.code } })
  const collections = useMemo(() => listReserveCollections(trips, photos, reserves), [trips, photos, reserves])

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
      subtitle={describeStates(birds)}
    >
      <SendStatus waitingCount={waitingCount} isCutOff={isCutOff} problem={problem} />
      {/* Only what's on this device, so the count could be short */}
      {!isComplete && error && <StateView kind="error" title="Your earlier trips didn't load" message={queryErrorMessage(error)} onRetry={retry} />}
      <SegmentedControl
        label="Your collection by"
        options={[{ value: 'birds', label: 'Birds' }, { value: 'reserves', label: 'Reserves' }, { value: 'sets', label: 'Sets' }, { value: 'photos', label: 'Photos' }, { value: 'stats', label: 'Stats' }]}
        value={view}
        onChange={setView}
      />
      {view === 'birds' && <LifeList birds={birds} birdName={birdName} reserveName={reserveName} onSelect={(bird) => router.push({ pathname: '/bird/[code]', params: { code: bird.code } })} />}
      {view === 'reserves' && <ReserveCollections collections={collections} reserveName={reserveName} onSelect={(id) => router.push({ pathname: '/reserve/[id]', params: { id } })} />}
      {view === 'stats' && (
        <StatsSummary
          trips={trips}
          photos={photos}
          birdName={birdName}
          reserveName={reserveName}
          onOpenBird={(code) => router.push({ pathname: '/bird/[code]', params: { code } })}
          onOpenTrip={(id) => router.push({ pathname: '/trip/[id]', params: { id } })}
          onOpenReserve={(id) => router.push({ pathname: '/reserve/[id]', params: { id } })}
        />
      )}
      {view === 'sets' && (
        <>
          <SetList title="In season now" hint="Birds to find at one time of year, at any reserve" sets={setProgress.filter(({ set }) => isInSeason(set))} onSelect={openSet} />
          <SetList title="Later in the year" sets={setProgress.filter(({ set }) => !isInSeason(set))} onSelect={openSet} />
        </>
      )}
      {view === 'photos' && (photos.length === 0
        ? <StateView kind="empty" title="No photos yet" message="Open one of your trips and press Add a photo. Your own photo goes on the bird's card." />
        : <PhotoGrid title="Your photos" photos={photos} caption={(photo) => birdName(photo.code)} onSelect={(photo) => router.push({ pathname: '/photo/[id]', params: { id: photo.id } })} />)}
    </Page>
  )
}
