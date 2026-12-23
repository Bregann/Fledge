import ProgressRing from '@/components/common/ProgressRing'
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
  const found = progress.seen + progress.heard

  return (
    <Pressable onPress={onPress} role="button" style={({ pressed }) => [styles.item, pressed && styles.itemPressed]}>
      <ProgressRing size={64} thickness={8} {...progress}>
        <Text aria-hidden style={styles.ringCount}>{found}</Text>
      </ProgressRing>
      <View style={styles.itemText}>
        <Text style={styles.itemName}>{name}</Text>
        {/* No total until the server has said what there is to collect there */}
        {progress.total > 0 && <Text style={styles.itemDetail}>{`${found} of ${progress.total} birds`}</Text>}
        <Text style={styles.itemDetail}>{tripCount === 1 ? '1 trip' : `${tripCount} trips`}</Text>
      </View>
    </Pressable>
  )
}
