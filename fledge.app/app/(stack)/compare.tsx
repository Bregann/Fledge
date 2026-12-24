import Button from '@/components/common/Button'
import StateView from '@/components/common/StateView'
import Comparison from '@/components/identify/Comparison'
import Page from '@/components/layout/Page'
import { queryErrorMessage } from '@/helpers/api/apiError'
import { birdsQuery } from '@/helpers/api/queryHelper'
import { nothingNoticed } from '@/helpers/ui/identifyHelper'
import { findPair } from '@/helpers/ui/lookalikeHelper'
import { lowerFirst } from '@/helpers/ui/wordsHelper'
import { useIdentifying } from '@/hooks/trips/useIdentifying'
import { useNames } from '@/hooks/ui/useNames'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeIdentifyStyles } from '@/styles/identifyStyles'
import { useQuery } from '@tanstack/react-query'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { View } from 'react-native'

export default function CompareScreen() {
  const { first, second, reserve, trip: tripId, unsure: unsureId } = useLocalSearchParams<{ first: string, second: string, reserve?: string, trip?: string, unsure?: string }>()
  const router = useRouter()
  const styles = useThemedStyles(makeIdentifyStyles)
  const { birdName } = useNames()
  const { trip, unsure, pick, saveForLater } = useIdentifying(tripId, unsureId)
  const { data, error, refetch } = useQuery(birdsQuery())

  if (!data) {
    return (
      <Page title="Which one was it?" kind="stack">
        {error ? <StateView kind="error" message={queryErrorMessage(error)} onRetry={refetch} /> : <StateView kind="loading" />}
      </Page>
    )
  }

  const pair = findPair(data.lookalikes, first, second)

  if (pair === undefined) {
    return (
      <Page title="Which one was it?" kind="stack">
        <StateView kind="empty" title="Fledge can't compare those two" />
      </Page>
    )
  }

  return (
    <Page title={trip ? 'Which one was it?' : `${birdName(first)} or ${lowerFirst(birdName(second))}?`} subtitle="Easily mixed up at a distance" kind="stack">
      <Comparison pair={pair} birdName={birdName} />
      {trip && (
        <>
          <View style={styles.pair}>
            {[first, second].map((code) => <Button key={code} label={birdName(code)} variant="primary" size="large" onPress={() => pick(code)} style={styles.pairButton} />)}
          </View>
          <Button label={unsure ? 'Still not sure, keep it for later' : 'Not sure, save it for later'} onPress={() => saveForLater(unsure ?? nothingNoticed, [first, second])} />
          {unsure && <Button label="It was something else" onPress={() => router.push({ pathname: '/identify/[reserve]', params: { reserve: reserve ?? trip.reserveId, trip: trip.id, unsure: unsure.id } })} />}
        </>
      )}
    </Page>
  )
}
