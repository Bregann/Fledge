import BirdPhoto from '@/components/birds/BirdPhoto'
import { TripChange } from '@/helpers/game/tripSummaryHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeGameStyles } from '@/styles/gameStyles'
import { Pressable, Text, View } from 'react-native'

interface TripChangeItemProps {
  change: TripChange
  name: string
  onPress: () => void
}

export default function TripChangeItem({ change: { bird, what }, name, onPress }: TripChangeItemProps) {
  const styles = useThemedStyles(makeGameStyles)

  return (
    <Pressable onPress={onPress} role="button" style={({ pressed }) => [styles.item, pressed && styles.itemPressed]}>
      <BirdPhoto code={bird.code} name={name} size={60} look={bird.state} ownPhoto={bird.photo} />
      <View style={styles.itemText}>
        <Text style={styles.itemName}>{name}</Text>
        <Text style={styles.itemDetail}>{what}</Text>
      </View>
    </Pressable>
  )
}
