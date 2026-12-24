import Button from '@/components/common/Button'
import StateView from '@/components/common/StateView'
import IdentifyBanner from '@/components/identify/IdentifyBanner'
import Page from '@/components/layout/Page'
import SendStatus from '@/components/trips/SendStatus'
import StartTrip from '@/components/trips/StartTrip'
import TripBirdList from '@/components/trips/TripBirdList'
import TripList from '@/components/trips/TripList'
import TripNotes from '@/components/trips/TripNotes'
import UnsureList from '@/components/trips/UnsureList'
import { useTrips } from '@/context/tripContext'
import { queryErrorMessage } from '@/helpers/api/apiError'
import { birdsQuery, reserveBirdsQuery, reserveQuery, reservesQuery } from '@/helpers/api/queryHelper'
import { measureFind } from '@/helpers/game/findHelper'
import { findBirdsBefore } from '@/helpers/trips/collectionHelper'
import { addToCount, countOf, finishTrip, setCount, setMethod, setNotes } from '@/helpers/trips/tripChanges'
import { formatDate, formatWhen } from '@/helpers/ui/dateHelper'
import { listLikelyBirds } from '@/helpers/ui/likelihoodHelper'
import { monthNames } from '@/helpers/ui/monthHelper'
import { notificationHelper } from '@/helpers/ui/notificationHelper'
import { listReserves } from '@/helpers/ui/reserveListHelper'
import { useCollected } from '@/hooks/game/useCollected'
import { useWorkOut } from '@/hooks/trips/useWorkOut'
import { useNames } from '@/hooks/ui/useNames'
import { usePosition } from '@/hooks/ui/usePosition'
import { TripDto } from '@/interfaces/api/trips/TripDto'
import { useQuery } from '@tanstack/react-query'
import { useRouter } from 'expo-router'
import { useMemo, useState } from 'react'

export default function TripScreen() {
  const { openTrip } = useTrips()
  return openTrip === null ? <NoTripOpen /> : <OpenTrip key={openTrip.id} trip={openTrip} />
}

function NoTripOpen() {
  const router = useRouter()
  const { trips, isComplete, error, retry, startTrip, waitingCount, isCutOff, problem } = useTrips()
  const { reserveName } = useNames()
  const { position, locating, locate } = usePosition()
  const [search, setSearch] = useState('')
  const reserves = useQuery(reservesQuery())
  const items = useMemo(() => listReserves(reserves.data?.reserves ?? [], search, position), [reserves.data, search, position])

  return (
    <Page title="Trip">
      {reserves.data && <StartTrip items={items} search={search} locating={locating} onSearchChange={setSearch} onLocate={locate} onStart={(reserve) => startTrip(reserve.id)} />}
      {!reserves.data && (reserves.error
        ? <StateView kind="error" title="The reserves didn't load" message={queryErrorMessage(reserves.error)} onRetry={reserves.refetch} />
        : <StateView kind="loading" />)}
      <SendStatus waitingCount={waitingCount} isCutOff={isCutOff} problem={problem} />
      <TripList trips={trips} reserveName={reserveName} onSelect={(trip) => router.push({ pathname: '/trip/[id]', params: { id: trip.id } })} />
      {reserves.data && !isComplete && (error
        ? <StateView kind="error" title="Your earlier trips didn't load" message={queryErrorMessage(error)} onRetry={retry} />
        : <StateView kind="loading" />)}
    </Page>
  )
}

interface OpenTripProps {
  trip: TripDto
}

function OpenTrip({ trip }: OpenTripProps) {
  const router = useRouter()
  const { trips, photos, changeOpenTrip, closeOpenTrip, waitingCount, isCutOff, problem } = useTrips()
  const { birdName, reserveName } = useNames()
  const { data: birds } = useQuery(birdsQuery())
  const { data: reserveBirds } = useQuery(reserveBirdsQuery(trip.reserveId))
  // Not shown here, but its page may be wanted once there's no signal
  useQuery(reserveQuery(trip.reserveId))
  const collected = useCollected(trip.reserveId)
  const foundBefore = useMemo(() => findBirdsBefore(trip, trips, photos), [trip, trips, photos])

  // An old trip shows what was about at the time
  const month = new Date(trip.startedAt).getMonth()
  const usual = useMemo(() => listLikelyBirds(reserveBirds?.birds ?? [], month), [reserveBirds, month])
  const isFinished = trip.endedAt !== null
  const count = `${trip.sightings.length} ${trip.sightings.length === 1 ? 'bird' : 'birds'}`

  const photographed = photos.filter((photo) => photo.tripId === trip.id).map((photo) => photo.code)

  // Too easy to lose a photo by one tap too many on the minus
  const add = (code: string, by: number) => {
    if (countOf(trip, code) + by <= 0 && photographed.includes(code)) {
      notificationHelper.error(`Delete your photo of ${birdName(code)} first, then take it off the trip`)
      return
    }

    changeOpenTrip((current) => addToCount(current, code, by))

    // Most ticks are quick ones, so only a badge or a finished set stops them
    if (by > 0 && countOf(trip, code) === 0) {
      const { badge, finishedSets } = measureFind(addToCount(trip, code, by), code, collected)

      if (badge !== null || finishedSets.length > 0) {
        router.push({ pathname: '/found', params: { trip: trip.id, bird: code } })
      }
    }
  }

  const workOut = useWorkOut(trip)

  const close = () => {
    if (!isFinished) {
      changeOpenTrip(finishTrip)
    }

    closeOpenTrip()
    router.push({ pathname: '/trip/[id]', params: { id: trip.id } })
  }

  return (
    <Page
      title={reserveName(trip.reserveId)}
      subtitle={isFinished ? `Changing your trip on ${formatDate(trip.startedAt)}, ${count}` : `Started ${formatWhen(trip.startedAt)}, ${count}`}
      action={<Button label={isFinished ? 'Done' : 'Finish'} variant="primary" onPress={close} />}
    >
      <SendStatus waitingCount={waitingCount} isCutOff={isCutOff} problem={problem} />
      <IdentifyBanner onPress={() => router.push({ pathname: '/identify/[reserve]', params: { reserve: trip.reserveId, trip: trip.id } })} />
      <Button label="Add a photo" icon="camera" onPress={() => router.push({ pathname: '/photo/new', params: { trip: trip.id } })} />
      <TripBirdList
        sightings={trip.sightings}
        photographed={photographed}
        usual={usual}
        month={monthNames[month]}
        birds={birds?.birds ?? []}
        foundBefore={foundBefore}
        onAdd={add}
        onSetCount={(code, total) => changeOpenTrip((current) => setCount(current, code, total))}
        onSetMethod={(code, method) => changeOpenTrip((current) => setMethod(current, code, method))}
        onOpen={(code) => router.push({ pathname: '/bird/[code]', params: { code, reserve: trip.reserveId } })}
      />
      <UnsureList unsure={trip.unsure} birdName={birdName} onSelect={workOut} />
      <TripNotes notes={trip.notes} onChange={(notes) => changeOpenTrip((current) => setNotes(current, notes))} />
    </Page>
  )
}
