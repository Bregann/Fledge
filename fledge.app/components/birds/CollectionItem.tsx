import BirdPhoto from '@/components/birds/BirdPhoto'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { FoundBird } from '@/interfaces/FoundBird'
import { makeBirdStyles } from '@/styles/birdStyles'
import { Pressable, Text } from 'react-native'

export interface CollectionBird {
  code: string
  name: string
}

interface CollectionItemProps {
  bird: CollectionBird
  /** Undefined for one still to find */
  found: FoundBird | undefined
  width: number
  onPress: () => void
}

export default function CollectionItem({ bird, found, width, onPress }: CollectionItemProps) {
  const styles = useThemedStyles(makeBirdStyles)

  return (
    <Pressable
      onPress={onPress}
      role="button"
      aria-label={`${bird.name}, ${found?.state.toLowerCase() ?? 'still to find'}`}
      style={({ pressed }) => [styles.tile, { width }, pressed && styles.pressed]}
    >
      <BirdPhoto code={bird.code} name={bird.name} size={76} look={found?.state ?? 'Missing'} ownPhoto={found?.photo} />
      <Text style={styles.tileName}>{bird.name}</Text>
    </Pressable>
  )
}
