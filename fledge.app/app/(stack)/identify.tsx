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
import { useIdentifying } from '@/hooks/trips/useIdentifying'
import { useReserveVisit } from '@/hooks/trips/useReserveVisit'
import { useNames } from '@/hooks/ui/useNames'
import { Noticed } from '@/interfaces/Noticed'
import { useQuery } from '@tanstack/react-query'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useMemo, useState } from 'react'

const MOST_PAIRS = 3

export default function IdentifyScreen() {
  const { reserve, trip: tripId, unsure: unsureId } = useLocalSearchParams<{ reserve: string, trip?: string, unsure?: string }>()
  const router = useRouter()
  const { birdName, reserveName } = useNames()
  const { trip, unsure, saveForLater, forget } = useIdentifying(tripId, unsureId)
  const { openTrip } = useTrips()
  const reserveId = Number(reserve)
  const { found } = useReserveVisit(reserveId)
  const { data, error, refetch } = useQuery(birdsQuery())
  const { data: reserveBirds } = useQuery(reserveBirdsQuery(reserveId))
  const [answers, setAnswers] = useState<Noticed | null>(null)
  // What they said when they saved it, until they change it
  const noticed = answers ?? unsure ?? nothingNoticed

  // An old trip's birds are the ones that were about at the time
  const month = trip ? new Date(trip.startedAt).getMonth() : currentMonth()
  const hasList = reserveBirds !== undefined && reserveBirds.birds.length > 0

  const birds = useMemo(() => {
    const all = new Map(data?.birds.map((bird) => [bird.code, bird]))
    // With no list for the reserve, it could be any bird in Fledge
    const codes = hasList ? listLikelyBirds(reserveBirds.birds, month).map((bird) => bird.code) : [...all.keys()]
    return codes.map((code) => all.get(code)).filter((bird) => bird !== undefined)
  }, [data, hasList, reserveBirds, month])

  const choices = useMemo(() => listChoices(birds), [birds])

  if (!data) {
    return (
      <Page title="What did you see?" kind="stack">
        {error ? <StateView kind="error" message={queryErrorMessage(error)} onRetry={refetch} /> : <StateView kind="loading" />}
      </Page>
    )
  }

  const matches = birds.filter((bird) => fits(bird, noticed))
  const isNarrowed = isAnythingNoticed(noticed)
  const pairs = isNarrowed ? findPairsAmong(data.lookalikes, matches.map((bird) => bird.code)).slice(0, MOST_PAIRS) : []
  const params = { reserve, trip: tripId, unsure: unsureId }

  return (
    <Page title="What did you see?" subtitle="Answer what you can and skip the rest" kind="stack">
      <IdentifyTools
        onPhoto={() => router.push({ pathname: '/photo/which', params })}
        // What's calling now can't have been on an earlier trip
        onListen={trip === null || trip.id === openTrip?.id ? () => router.push({ pathname: '/listen', params: { reserve, trip: tripId } }) : undefined}
      />
      <Questions choices={choices} noticed={noticed} onChange={setAnswers} />
      <MatchList
        matches={matches}
        where={hasList ? `at ${reserveName(reserveId)} in ${monthNames[month]}` : 'in the UK'}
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
