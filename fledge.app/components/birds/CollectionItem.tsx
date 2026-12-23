import BirdPhoto from '@/components/birds/BirdPhoto'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { ReserveBirdDto } from '@/interfaces/api/birds/ReserveBirdDto'
import { SightingMethod } from '@/interfaces/api/trips/TripSightingDto'
import { makeBirdStyles } from '@/styles/birdStyles'
import { Pressable, Text } from 'react-native'

interface CollectionItemProps {
  bird: ReserveBirdDto
  /** Undefined for one still to find */
  method: SightingMethod | undefined
  width: number
  onPress: () => void
}

export default function CollectionItem({ bird, method, width, onPress }: CollectionItemProps) {
  const styles = useThemedStyles(makeBirdStyles)

  return (
    <Pressable
      onPress={onPress}
      role="button"
      aria-label={`${bird.name}, ${method?.toLowerCase() ?? 'still to find'}`}
      style={({ pressed }) => [styles.tile, { width }, pressed && styles.pressed]}
    >
      <BirdPhoto code={bird.code} name={bird.name} size={76} look={method ?? 'Missing'} />
      <Text style={styles.tileName}>{bird.name}</Text>
    </Pressable>
  )
}
