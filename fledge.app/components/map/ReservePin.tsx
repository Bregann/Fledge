import ProgressRing from '@/components/common/ProgressRing'
import { CollectionProgress } from '@/helpers/trips/collectionHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { PIN_SIZE, makeMapStyles } from '@/styles/mapStyles'
import { Pressable, Text, View } from 'react-native'

interface ReservePinProps {
  name: string
  selected: boolean
  /** Undefined until they've been */
  progress?: CollectionProgress
  onPress: () => void
}

const NOT_STARTED: CollectionProgress = { photographed: 0, seen: 0, heard: 0, found: 0, total: 0 }

/** A reserve on the map, in a ring that fills as its birds are found */
export default function ReservePin({ name, selected, progress = NOT_STARTED, onPress }: ReservePinProps) {
  const styles = useThemedStyles(makeMapStyles)
  const label = progress.total === 0 ? name : `${name}, ${progress.found} of ${progress.total} birds`

  return (
    <Pressable onPress={onPress} role="button" aria-label={label} aria-pressed={selected} style={({ pressed }) => [styles.pin, pressed && styles.pressed]}>
      <View style={[styles.pinDisc, selected && styles.pinDiscSelected]}>
        <ProgressRing size={PIN_SIZE - 6} thickness={5} {...progress} isOnPrimary={selected}>
          <View style={[styles.pinDot, selected && styles.pinDotSelected]} />
        </ProgressRing>
      </View>
      <Text style={[styles.pinLabel, selected && styles.pinLabelSelected]} numberOfLines={2}>{name}</Text>
    </Pressable>
  )
}
