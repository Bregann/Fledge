import ProgressRing from '@/components/common/ProgressRing'
import BadgeMark from '@/components/game/BadgeMark'
import { describeBadge, findBadge } from '@/helpers/game/badgeHelper'
import { ReserveCollection } from '@/helpers/trips/reserveCollectionHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeCollectionStyles } from '@/styles/collectionStyles'
import { Pressable, Text, View } from 'react-native'

interface ReserveCollectionItemProps {
  collection: ReserveCollection
  name: string
  onPress: () => void
}

export default function ReserveCollectionItem({ collection: { progress, tripCount }, name, onPress }: ReserveCollectionItemProps) {
  const styles = useThemedStyles(makeCollectionStyles)
  const badge = findBadge(progress)
  const trips = tripCount === 1 ? '1 trip' : `${tripCount} trips`

  return (
    <Pressable onPress={onPress} role="button" style={({ pressed }) => [styles.item, pressed && styles.itemPressed]}>
      <ProgressRing size={64} thickness={8} {...progress}>
        <Text aria-hidden style={styles.ringCount}>{progress.found}</Text>
      </ProgressRing>
      <View style={styles.itemText}>
        <Text style={styles.itemName}>{name}</Text>
        {/* No total until the server has said what there is to collect there */}
        <Text style={styles.itemDetail}>{progress.total > 0 ? `${progress.found} of ${progress.total} birds, ${trips}` : trips}</Text>
        {progress.total > 0 && <Text style={styles.itemDetail}>{describeBadge(progress)}</Text>}
      </View>
      {badge !== null && <BadgeMark level={badge} size={40} />}
    </Pressable>
  )
}
