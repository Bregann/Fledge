import CollectionGrid from '@/components/birds/CollectionGrid'
import StateView from '@/components/common/StateView'
import Page from '@/components/layout/Page'
import { queryErrorMessage } from '@/helpers/api/apiError'
import { birdsQuery } from '@/helpers/api/queryHelper'
import { describeSeason, isFinished, isInSeason, measureSet } from '@/helpers/game/seasonalSetHelper'
import { useCollected } from '@/hooks/game/useCollected'
import { useNames } from '@/hooks/ui/useNames'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeGameStyles } from '@/styles/gameStyles'
import { useQuery } from '@tanstack/react-query'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { Text } from 'react-native'

export default function SetScreen() {
  const { code } = useLocalSearchParams<{ code: string }>()
  const router = useRouter()
  const styles = useThemedStyles(makeGameStyles)
  const { data, error, isLoading, refetch } = useQuery(birdsQuery())
  const { trips, photos } = useCollected(undefined)
  const { birdName } = useNames()
  const set = data?.sets.find((existing) => existing.code === code)

  if (set === undefined) {
    return (
      <Page title="Seasonal set" kind="stack">
        {isLoading && <StateView kind="loading" />}
        {error && !data && <StateView kind="error" message={queryErrorMessage(error)} onRetry={refetch} />}
        {data && <StateView kind="empty" title="That set isn't in Fledge" />}
      </Page>
    )
  }

  const progress = measureSet(set, trips, photos)
  const count = isFinished(progress) ? 'All found' : `${progress.found.size} of ${set.birds.length} found`

  return (
    <Page title={set.name} subtitle={`${describeSeason(set)}. ${count}`} kind="stack">
      <Text style={styles.gain}>{set.hint}</Text>
      <CollectionGrid
        title="Birds to find"
        hint={isInSeason(set) ? "At any reserve. They're in season now." : `At any reserve, from ${describeSeason(set)}`}
        birds={set.birds.map((bird) => ({ code: bird, name: birdName(bird) }))}
        found={progress.found}
        onSelect={(bird) => router.push({ pathname: '/bird/[code]', params: { code: bird.code } })}
      />
    </Page>
  )
}
