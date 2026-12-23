import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeMapStyles } from '@/styles/mapStyles'
import { Pressable, Text, View } from 'react-native'

interface ReservePinProps {
  name: string
  selected: boolean
  onPress: () => void
}

/** A reserve on the map: an empty ring, ready to fill as its birds are found */
export default function ReservePin({ name, selected, onPress }: ReservePinProps) {
  const styles = useThemedStyles(makeMapStyles)

  return (
    <Pressable onPress={onPress} role="button" aria-label={name} aria-pressed={selected} style={({ pressed }) => [styles.pin, pressed && styles.pressed]}>
      <View style={[styles.pinDisc, selected && styles.pinDiscSelected]}>
        <View style={[styles.pinRing, selected && styles.pinRingSelected]}>
          <View style={[styles.pinDot, selected && styles.pinDotSelected]} />
        </View>
      </View>
      <Text style={[styles.pinLabel, selected && styles.pinLabelSelected]} numberOfLines={2}>{name}</Text>
    </Pressable>
  )
}
