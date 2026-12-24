import BirdPhoto from '@/components/birds/BirdPhoto'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { FoundBird } from '@/interfaces/FoundBird'
import { makeCollectionStyles } from '@/styles/collectionStyles'
import { Pressable, Text, View } from 'react-native'

interface StatItemProps {
  name: string
  detail: string
  /** The number it's here for */
  value: string
  /** Shows its photo */
  bird?: FoundBird
  onPress: () => void
}

/** A bird, a trip or a reserve that stands out */
export default function StatItem({ name, detail, value, bird, onPress }: StatItemProps) {
  const styles = useThemedStyles(makeCollectionStyles)

  return (
    <Pressable onPress={onPress} role="button" style={({ pressed }) => [styles.item, pressed && styles.itemPressed]}>
      {bird && <BirdPhoto code={bird.code} name={name} size={52} look={bird.state} ownPhoto={bird.photo} />}
      <View style={styles.itemText}>
        <Text style={styles.itemName}>{name}</Text>
        <Text style={styles.itemDetail}>{detail}</Text>
      </View>
      <Text style={styles.itemValue}>{value}</Text>
    </Pressable>
  )
}
