import Button from '@/components/common/Button'
import StateView from '@/components/common/StateView'
import Page from '@/components/layout/Page'
import HeardList from '@/components/sounds/HeardList'
import ListeningPanel from '@/components/sounds/ListeningPanel'
import ModelDownload from '@/components/sounds/ModelDownload'
import { useTrips } from '@/context/tripContext'
import { queryErrorMessage } from '@/helpers/api/apiError'
import { birdsQuery, reserveBirdsQuery, soundModelQuery } from '@/helpers/api/queryHelper'
import { formatListened } from '@/helpers/sounds/heardHelper'
import { makeListedSounds } from '@/helpers/sounds/listedSounds'
import { ListeningStatus } from '@/helpers/sounds/listener'
import { findBirdsBefore } from '@/helpers/trips/collectionHelper'
import { setCount, tickHeard } from '@/helpers/trips/tripChanges'
import { listLikelyBirds } from '@/helpers/ui/likelihoodHelper'
import { currentMonth } from '@/helpers/ui/monthHelper'
import { useListening } from '@/hooks/sounds/useListening'
import { useFoundAt } from '@/hooks/trips/useFoundAt'
import { useIdentifying } from '@/hooks/trips/useIdentifying'
import { useNames } from '@/hooks/ui/useNames'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeSoundStyles } from '@/styles/soundStyles'
import { useQuery } from '@tanstack/react-query'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useMemo, useState } from 'react'
import { Text } from 'react-native'

const titles: Partial<Record<ListeningStatus, string>> = { listening: 'Listening', paused: 'Paused' }

/** What to say when it can't listen */
const problems: Partial<Record<ListeningStatus, { title: string, message: string }>> = {
  refused: { title: 'Fledge needs the microphone', message: "Allow it for Fledge in your phone's or browser's settings, then try again." },
  noMicrophone: { title: "The microphone didn't start", message: 'Something else may be using it. Close that and try again.' },
  failed: { title: 'Listening stopped working', message: 'This device may be short of memory. Close some other apps and try again.' },
}

/** As a tab it's for the trip that's open, or anywhere in the UK. Opened for a reserve, its address says which */
export default function ListenScreen() {
  const { reserve, trip } = useLocalSearchParams<{ reserve?: string, trip?: string }>()
  const { openTrip } = useTrips()

  if (reserve !== undefined) {
    return <Listen kind="stack" reserve={reserve} tripId={trip} />
  }

  // Starts again for another trip, as what it's heard belongs to the last one
  return <Listen key={openTrip?.id} kind="tab" reserve={openTrip?.reserveId.toString()} tripId={openTrip?.id} />
}

interface ListenProps {
  kind: 'tab' | 'stack'
  reserve?: string
  tripId?: string
}

function Listen({ kind, reserve, tripId }: ListenProps) {
  const styles = useThemedStyles(makeSoundStyles)
  const router = useRouter()
  const { trips, photos, changeOpenTrip } = useTrips()
  const { reserveName } = useNames()
  const { trip, backToTrip } = useIdentifying(tripId, undefined)
  const reserveId = reserve === undefined ? undefined : Number(reserve)
  const found = useFoundAt(reserveId)
  const { data: birds } = useQuery(birdsQuery())
  const { data: reserveBirds } = useQuery({ ...reserveBirdsQuery(reserveId ?? 0), enabled: reserveId !== undefined })
  const { data: model, error, refetch } = useQuery(soundModelQuery())
  const [added, setAdded] = useState<ReadonlySet<string>>(new Set())

  const month = currentMonth()
  const usual = useMemo(() => new Set(listLikelyBirds(reserveBirds?.birds ?? [], month).map((bird) => bird.code)), [reserveBirds, month])
  const foundBefore = useMemo(() => trip ? findBirdsBefore(trip, trips, photos) : found, [trip, trips, photos, found])
  const { status, downloaded, seconds, heard, slices, download, start, pause } = useListening(model, usual)
  const sounds = makeListedSounds(heard, seconds, { birds: birds?.birds ?? [], usual, month, foundBefore, trip, added })
  const problem = problems[status]
  const hasStarted = seconds > 0 || status === 'listening' || status === 'paused'

  const toggle = (code: string) => {
    const isAdded = sounds.some((bird) => bird.code === code && bird.onTrip === 'added')
    changeOpenTrip((current) => isAdded ? setCount(current, code, 0) : tickHeard(current, code))
    setAdded((current) => new Set(isAdded ? [...current].filter((existing) => existing !== code) : [...current, code]))
  }

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'))
  // With no trip, the tab has nowhere to go back to
  const leave = kind === 'stack' ? goBack : undefined
  const finish = trip ? backToTrip : leave

  return (
    <Page
      title={titles[status] ?? 'Listen'}
      subtitle={reserveId === undefined ? 'Start a trip to keep what you hear' : `At ${reserveName(reserveId)}`}
      kind={kind}
      action={hasStarted ? <Text style={styles.timer} role="timer" aria-label={`Listened for ${formatListened(seconds)}`}>{formatListened(seconds)}</Text> : undefined}
    >
      {!model && (error ? <StateView kind="error" title="You can't listen yet" message={queryErrorMessage(error)} onRetry={refetch} /> : <StateView kind="loading" />)}
      {model && status === 'needsDownload' && <ModelDownload size={model.size} state="needed" downloaded={0} onDownload={download} />}
      {model && status === 'downloading' && <ModelDownload size={model.size} state="downloading" downloaded={downloaded} onDownload={download} />}
      {model && status === 'downloadFailed' && <ModelDownload size={model.size} state="failed" downloaded={0} onDownload={download} />}
      {model && status === 'starting' && !hasStarted && <StateView kind="loading" />}
      {problem && <StateView kind="error" title={problem.title} message={problem.message} onRetry={start} />}
      {hasStarted && !problem && <ListeningPanel slices={slices} calls={sounds} isPaused={status === 'paused'} onPause={pause} onCarryOn={start} onDone={finish} />}
      {hasStarted && (
        <HeardList
          birds={sounds}
          hasTrip={trip !== null}
          onSelect={(code) => router.push({ pathname: '/bird/[code]', params: { code, reserve } })}
          onToggle={toggle}
        />
      )}
      {hasStarted && problem && finish && <Button label="Done" onPress={finish} />}
    </Page>
  )
}
