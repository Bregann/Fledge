import Ring from '@/components/common/Ring'
import BadgeMark from '@/components/game/BadgeMark'
import { useTheme } from '@/context/themeContext'
import { findBadge } from '@/helpers/game/badgeHelper'
import { describeGain } from '@/helpers/game/tripSummaryHelper'
import { CollectionProgress } from '@/helpers/trips/collectionHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeGameStyles } from '@/styles/gameStyles'
import { Text, View } from 'react-native'

interface TripProgressProps {
  before: CollectionProgress
  after: CollectionProgress
}

/** What a trip added to the reserve's collection, with the new part of the ring in orange */
export default function TripProgress({ before, after }: TripProgressProps) {
  const styles = useThemedStyles(makeGameStyles)
  const { theme: { colours } } = useTheme()
  const badge = findBadge(after)
  const hasEarnedBadge = badge !== null && badge !== findBadge(before)

  return (
    <View style={styles.progress}>
      <Ring
        size={124}
        thickness={14}
        total={after.total}
        track={colours.ringTrack}
        arcs={[{ count: before.found, colour: colours.seen }, { count: after.found - before.found, colour: colours.photographed }]}
      >
        <Text style={styles.progressCount}>{after.found}</Text>
        <Text style={styles.progressTotal}>of {after.total}</Text>
      </Ring>
      <View style={styles.progressText}>
        {hasEarnedBadge && <BadgeMark level={badge} size={44} />}
        <Text style={styles.gain}>{describeGain(before, after)}</Text>
      </View>
    </View>
  )
}
