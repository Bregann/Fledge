import Button from '@/components/common/Button'
import DeleteButton from '@/components/common/DeleteButton'
import StateView from '@/components/common/StateView'
import SetList from '@/components/game/SetList'
import TripChanges from '@/components/game/TripChanges'
import TripProgress from '@/components/game/TripProgress'
import Page from '@/components/layout/Page'
import PhotoGrid from '@/components/photos/PhotoGrid'
import SendStatus from '@/components/trips/SendStatus'
import TripBirdGrid from '@/components/trips/TripBirdGrid'
import TripNotes from '@/components/trips/TripNotes'
import UnsureList from '@/components/trips/UnsureList'
import { useTrips } from '@/context/tripContext'
import { queryErrorMessage } from '@/helpers/api/apiError'
import { summariseTrip } from '@/helpers/game/tripSummaryHelper'
import { findNewBirds } from '@/helpers/trips/collectionHelper'
import { canCarryOn, carryOnTrip, setNotes } from '@/helpers/trips/tripChanges'
import { formatSpan } from '@/helpers/ui/dateHelper'
import { notificationHelper } from '@/helpers/ui/notificationHelper'
import { useCollected } from '@/hooks/game/useCollected'
import { useWorkOut } from '@/hooks/trips/useWorkOut'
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
  const { trips, photos, isComplete, error, retry, openTrip, changeTrip, reopenTrip, removeTrip, waitingCount, isCutOff, problem } = useTrips()
  const { birdName, reserveName } = useNames()
  const trip = trips.find((existing) => existing.id === id)
  const workOut = useWorkOut(trip)
  const collected = useCollected(trip?.reserveId)

  if (trip === undefined) {
    return (
      <Page title="Trip" kind="stack">
        {isComplete && <StateView kind="empty" title="This trip isn't here" message="It may have been deleted." />}
        {!isComplete && (error ? <StateView kind="error" message={queryErrorMessage(error)} onRetry={retry} /> : <StateView kind="loading" />)}
      </Page>
    )
  }

  const tripPhotos = photos.filter((photo) => photo.tripId === trip.id)
  const newBirds = findNewBirds(trip, trips)
  const { before, after, changes, sets } = summariseTrip(trip, collected)
  const openBird = (code: string) => router.push({ pathname: '/bird/[code]', params: { code, reserve: trip.reserveId } })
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
      {/* No ring until it's known what there is to collect there */}
      {trip.sightings.length > 0 && after.total > 0 && <TripProgress before={before} after={after} />}
      <TripChanges changes={changes} birdName={birdName} onOpen={openBird} />
      <SetList title="Seasonal sets" sets={sets} onSelect={(set) => router.push({ pathname: '/set/[code]', params: { code: set.code } })} />
      <UnsureList unsure={trip.unsure} birdName={birdName} onSelect={workOut} />
      {trip.sightings.length > 0 && (
        <TripBirdGrid
          sightings={trip.sightings}
          photos={tripPhotos}
          newBirds={newBirds}
          birdName={birdName}
          onOpen={openBird}
        />
      )}
      {tripPhotos.length > 0 && (
        <PhotoGrid title="Photos" photos={tripPhotos} caption={(photo) => birdName(photo.code)} onSelect={(photo) => router.push({ pathname: '/photo/[id]', params: { id: photo.id } })} />
      )}
      {isOpen && <Button label="Back to your trip" variant="primary" size="large" onPress={() => router.navigate('/trip')} />}
      {!isOpen && isRecent && <Button label="Keep birdwatching" variant="primary" size="large" onPress={() => putOnTripTab(trip.endedAt === null ? trip : carryOnTrip(trip))} />}
      {!isOpen && !isRecent && <Button label="Change what you found" onPress={() => putOnTripTab(trip)} />}
      <Button label="Add a photo" icon="camera" onPress={() => router.push({ pathname: '/photo/new', params: { trip: trip.id } })} />
      <Button label="See this reserve" onPress={() => router.push({ pathname: '/reserve/[id]', params: { id: trip.reserveId } })} />
      <TripNotes key={trip.id} notes={trip.notes} onChange={(notes) => changeTrip(setNotes(trip, notes))} />
      <DeleteButton label="Delete trip" question="Delete this trip? Birds you only found on it will leave your collection, and its photos go too. You can't undo it." onDelete={remove} />
    </Page>
  )
}
