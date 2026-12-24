import Button from '@/components/common/Button'
import StateView from '@/components/common/StateView'
import IdentifyTools from '@/components/identify/IdentifyTools'
import LookalikeList from '@/components/identify/LookalikeList'
import MatchList from '@/components/identify/MatchList'
import Questions from '@/components/identify/Questions'
import Page from '@/components/layout/Page'
import { useTrips } from '@/context/tripContext'
import { queryErrorMessage } from '@/helpers/api/apiError'
import { birdsQuery, reserveBirdsQuery } from '@/helpers/api/queryHelper'
import { fits, isAnythingNoticed, listChoices, nothingNoticed } from '@/helpers/ui/identifyHelper'
import { listLikelyBirds } from '@/helpers/ui/likelihoodHelper'
import { findPairsAmong } from '@/helpers/ui/lookalikeHelper'
import { currentMonth, monthNames } from '@/helpers/ui/monthHelper'
import { useFoundAt } from '@/hooks/trips/useFoundAt'
import { useIdentifying } from '@/hooks/trips/useIdentifying'
import { useNames } from '@/hooks/ui/useNames'
import { Noticed } from '@/interfaces/Noticed'
import { useQuery } from '@tanstack/react-query'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useMemo, useState } from 'react'

const MOST_PAIRS = 3

/** As a tab it's for the trip that's open, or any bird in the UK. Opened for a reserve or an earlier trip, its address says which */
export default function IdentifyScreen() {
  const { reserve, trip, unsure } = useLocalSearchParams<{ reserve?: string, trip?: string, unsure?: string }>()
  const { openTrip } = useTrips()

  if (reserve !== undefined) {
    return <Identify kind="stack" reserve={reserve} tripId={trip} unsureId={unsure} />
  }

  // A tab stays open, so adding a bird to the trip clears the answers ready for the next one
  const birdsAdded = openTrip === null ? 0 : openTrip.unsure.length + openTrip.sightings.reduce((total, sighting) => total + sighting.count, 0)

  return <Identify key={`${openTrip?.id} ${birdsAdded}`} kind="tab" reserve={openTrip?.reserveId.toString()} tripId={openTrip?.id} />
}

interface IdentifyProps {
  kind: 'tab' | 'stack'
  reserve?: string
  tripId?: string
  unsureId?: string
}

function Identify({ kind, reserve, tripId, unsureId }: IdentifyProps) {
  const router = useRouter()
  const { birdName, reserveName } = useNames()
  const { trip, unsure, saveForLater, forget } = useIdentifying(tripId, unsureId)
  const { openTrip } = useTrips()
  const reserveId = reserve === undefined ? undefined : Number(reserve)
  const found = useFoundAt(reserveId)
  const { data, error, refetch } = useQuery(birdsQuery())
  const { data: reserveBirds } = useQuery({ ...reserveBirdsQuery(reserveId ?? 0), enabled: reserveId !== undefined })
  const [answers, setAnswers] = useState<Noticed | null>(null)
  // What they said when they saved it, until they change it
  const noticed = answers ?? unsure ?? nothingNoticed

  // An old trip's birds are the ones that were about at the time
  const month = trip ? new Date(trip.startedAt).getMonth() : currentMonth()
  const hasList = reserveId !== undefined && reserveBirds !== undefined && reserveBirds.birds.length > 0

  const birds = useMemo(() => {
    const all = new Map(data?.birds.map((bird) => [bird.code, bird]))
    // With no reserve, or no list for it, it could be any bird in Fledge
    const codes = hasList ? listLikelyBirds(reserveBirds.birds, month).map((bird) => bird.code) : [...all.keys()]
    return codes.map((code) => all.get(code)).filter((bird) => bird !== undefined)
  }, [data, hasList, reserveBirds, month])

  const choices = useMemo(() => listChoices(birds), [birds])

  if (!data) {
    return (
      <Page title="What did you see?" kind={kind}>
        {error ? <StateView kind="error" message={queryErrorMessage(error)} onRetry={refetch} /> : <StateView kind="loading" />}
      </Page>
    )
  }

  const matches = birds.filter((bird) => fits(bird, noticed))
  const isNarrowed = isAnythingNoticed(noticed)
  const pairs = isNarrowed ? findPairsAmong(data.lookalikes, matches.map((bird) => bird.code)).slice(0, MOST_PAIRS) : []
  const params = { reserve, trip: tripId, unsure: unsureId }

  return (
    <Page title="What did you see?" subtitle="Answer what you can and skip the rest" kind={kind}>
      <IdentifyTools
        onPhoto={() => router.push({ pathname: '/photo/which', params })}
        // Listening has its own tab, and what's calling now can't have been on an earlier trip
        onListen={reserve !== undefined && kind === 'stack' && (trip === null || trip.id === openTrip?.id) ? () => router.push({ pathname: '/listen/[reserve]', params: { reserve, trip: tripId } }) : undefined}
      />
      <Questions choices={choices} noticed={noticed} onChange={setAnswers} />
      <MatchList
        matches={matches}
        where={hasList ? `at ${reserveName(reserveId)} in ${monthNames[month]}` : 'in the UK'}
        isRanked={hasList}
        found={found}
        onClear={isNarrowed ? () => setAnswers(nothingNoticed) : undefined}
        onSelect={(bird) => router.push({ pathname: '/bird/[code]', params: { code: bird.code, ...params } })}
      />
      <LookalikeList
        title="Hard to tell apart?"
        pairs={pairs}
        birdName={birdName}
        onSelect={(pair) => router.push({ pathname: '/compare', params: { first: pair.first, second: pair.second, ...params } })}
      />
      {trip && isNarrowed && <Button label={unsure ? 'Still not sure, keep it for later' : 'Not sure, save it for later'} onPress={() => saveForLater(noticed, [])} />}
      {unsure && <Button label="Take it off this trip" onPress={forget} />}
    </Page>
  )
}
