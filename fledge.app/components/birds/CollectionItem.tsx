import BirdPhoto from '@/components/birds/BirdPhoto'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { ReserveBirdDto } from '@/interfaces/api/birds/ReserveBirdDto'
import { makeBirdStyles } from '@/styles/birdStyles'
import { Pressable, Text } from 'react-native'

interface CollectionItemProps {
  bird: ReserveBirdDto
  width: number
  onPress: () => void
}

export default function CollectionItem({ bird, width, onPress }: CollectionItemProps) {
  const styles = useThemedStyles(makeBirdStyles)

  return (
    <Pressable onPress={onPress} role="button" aria-label={`${bird.name}, still to find`} style={({ pressed }) => [styles.tile, { width }, pressed && styles.pressed]}>
      <BirdPhoto code={bird.code} name={bird.name} size={76} look="missing" />
      <Text style={styles.tileName}>{bird.name}</Text>
    </Pressable>
  )
}
