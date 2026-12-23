import ProgressRing from '@/components/common/ProgressRing'
import { CollectionProgress } from '@/helpers/trips/collectionHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeBirdStyles } from '@/styles/birdStyles'
import { Text, View } from 'react-native'

interface ReserveProgressProps {
  progress: CollectionProgress
}

/** How much of a reserve's collection they've found */
export default function ReserveProgress({ progress }: ReserveProgressProps) {
  const styles = useThemedStyles(makeBirdStyles)

  const { photographed, seen, heard, found, total } = progress

  const key = [
    // Not until there's one, as a photo is never needed
    ...(photographed > 0 ? [{ label: 'photographed', count: photographed, dot: styles.progressDotPhotographed }] : []),
    { label: 'seen', count: seen, dot: styles.progressDotSeen },
    { label: 'heard', count: heard, dot: styles.progressDotHeard },
    { label: 'still to find', count: total - found, dot: styles.progressDotMissing },
  ]

  return (
    <View style={styles.progress}>
      <ProgressRing size={148} thickness={16} {...progress}>
        <Text style={styles.progressCount}>{found}</Text>
        <Text style={styles.progressTotal}>of {total} birds</Text>
      </ProgressRing>
      <View style={styles.progressKey}>
        {key.map(({ label, count, dot }) => (
          <View key={label} style={styles.progressKeyRow}>
            <View style={[styles.progressDot, dot]} />
            <Text style={styles.progressKeyText}><Text style={styles.progressKeyNumber}>{count}</Text> {label}</Text>
          </View>
        ))}
      </View>
    </View>
  )
}
