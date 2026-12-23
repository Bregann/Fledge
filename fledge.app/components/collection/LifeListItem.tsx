import BirdPhoto from '@/components/birds/BirdPhoto'
import { formatDate } from '@/helpers/ui/dateHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { FoundBird } from '@/interfaces/FoundBird'
import { makeCollectionStyles } from '@/styles/collectionStyles'
import { Pressable, Text, View } from 'react-native'

interface LifeListItemProps {
  bird: FoundBird
  name: string
  reserveName: string
  onPress: () => void
}

export default function LifeListItem({ bird, name, reserveName, onPress }: LifeListItemProps) {
  const styles = useThemedStyles(makeCollectionStyles)

  return (
    <Pressable onPress={onPress} role="button" style={({ pressed }) => [styles.item, pressed && styles.itemPressed]}>
      <BirdPhoto code={bird.code} name={name} size={58} look={bird.state} ownPhoto={bird.photo} />
      <View style={styles.itemText}>
        <Text style={styles.itemName}>{name}</Text>
        <Text style={styles.itemDetail}>{`${bird.state} at ${reserveName}, ${formatDate(bird.foundAt)}`}</Text>
      </View>
    </Pressable>
  )
}
