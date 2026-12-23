import Button from '@/components/common/Button'
import StateView from '@/components/common/StateView'
import Page from '@/components/layout/Page'
import DeleteTrip from '@/components/trips/DeleteTrip'
import SendStatus from '@/components/trips/SendStatus'
import TripBirdGrid from '@/components/trips/TripBirdGrid'
import TripNotes from '@/components/trips/TripNotes'
import { useTrips } from '@/context/tripContext'
import { queryErrorMessage } from '@/helpers/api/apiError'
import { findNewBirds } from '@/helpers/trips/collectionHelper'
import { canCarryOn, carryOnTrip, setNotes } from '@/helpers/trips/tripChanges'
import { formatSpan } from '@/helpers/ui/dateHelper'
import { notificationHelper } from '@/helpers/ui/notificationHelper'
import { useNames } from '@/hooks/ui/useNames'
import { TripDto } from '@/interfaces/api/trips/TripDto'
import { useLocalSearchParams, useRouter } from 'expo-router'

const describeBirds = (count: number, newCount: number): string => {
  const birds = count === 1 ? '1 bird' : `${count} birds`

  if (count === 0) {
    return 'No birds yet'
  }

  if (newCount === 0) {
    return birds
  }

  if (newCount === count) {
    return count === 1 ? '1 new bird' : `${birds}, all new`
  }

  return `${birds}, ${newCount} of them new`
}

export default function TripDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const { trips, isComplete, error, retry, openTrip, changeTrip, reopenTrip, removeTrip, waitingCount, isCutOff, problem } = useTrips()
  const { birdName, reserveName } = useNames()
  const trip = trips.find((existing) => existing.id === id)

  if (trip === undefined) {
    return (
      <Page title="Trip" kind="stack">
        {isComplete && <StateView kind="empty" title="This trip isn't here" message="It may have been deleted." />}
        {!isComplete && (error ? <StateView kind="error" message={queryErrorMessage(error)} onRetry={retry} /> : <StateView kind="loading" />)}
      </Page>
    )
  }

  const newBirds = findNewBirds(trip, trips)
  const isOpen = openTrip?.id === trip.id
  // Under way on another device counts too
  const isRecent = trip.endedAt === null || canCarryOn(trip)

  const putOnTripTab = (changed: TripDto) => {
    if (openTrip !== null && !isOpen) {
      notificationHelper.error(`Finish your trip at ${reserveName(openTrip.reserveId)} first`)
      return
    }

    if (changed !== trip) {
      changeTrip(changed)
    }

    reopenTrip(changed)
    router.navigate('/trip')
  }

  const remove = () => {
    removeTrip(trip.id)
    router.navigate('/trip')
  }

  return (
    <Page title={describeBirds(trip.sightings.length, newBirds.length)} subtitle={`${reserveName(trip.reserveId)}, ${formatSpan(trip.startedAt, trip.endedAt)}`} kind="stack">
      <SendStatus waitingCount={waitingCount} isCutOff={isCutOff} problem={problem} />
      {trip.sightings.length > 0 && (
        <TripBirdGrid
          sightings={trip.sightings}
          newBirds={newBirds}
          birdName={birdName}
          onOpen={(code) => router.push({ pathname: '/bird/[code]', params: { code, reserve: trip.reserveId } })}
        />
      )}
      {isOpen && <Button label="Back to your trip" variant="primary" size="large" onPress={() => router.navigate('/trip')} />}
      {!isOpen && isRecent && <Button label="Keep birdwatching" variant="primary" size="large" onPress={() => putOnTripTab(trip.endedAt === null ? trip : carryOnTrip(trip))} />}
      {!isOpen && !isRecent && <Button label="Change what you found" onPress={() => putOnTripTab(trip)} />}
      <Button label="See this reserve" onPress={() => router.push({ pathname: '/reserve/[id]', params: { id: trip.reserveId } })} />
      <TripNotes key={trip.id} notes={trip.notes} onChange={(notes) => changeTrip(setNotes(trip, notes))} />
      <DeleteTrip onDelete={remove} />
    </Page>
  )
}
