import BirdPhoto from '@/components/birds/BirdPhoto'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { NamedBird } from '@/interfaces/NamedBird'
import { makeIdentifyStyles } from '@/styles/identifyStyles'
import { Pressable, Text, View } from 'react-native'

interface MatchItemProps {
  bird: NamedBird
  /** They haven't found it at this reserve, or anywhere if there isn't one */
  isNew: boolean
  onPress: () => void
}

/** A bird it could be. Always in colour, whether or not it's been found, because the colours are what they're checking */
export default function MatchItem({ bird, isNew, onPress }: MatchItemProps) {
  const styles = useThemedStyles(makeIdentifyStyles)

  return (
    <Pressable onPress={onPress} role="button" style={({ pressed }) => [styles.match, pressed && styles.rowPressed]}>
      <BirdPhoto code={bird.code} name={bird.name} size={68} />
      <View style={styles.matchText}>
        <Text style={styles.matchName}>{bird.name}</Text>
        <Text style={styles.matchTip}>{bird.tip}</Text>
      </View>
      {isNew && <Text style={styles.matchNew}>New</Text>}
    </Pressable>
  )
}
