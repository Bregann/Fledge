import BirdPhoto from '@/components/birds/BirdPhoto'
import Likelihood from '@/components/birds/Likelihood'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { ReserveBirdDto } from '@/interfaces/api/birds/ReserveBirdDto'
import { SightingMethod } from '@/interfaces/api/trips/TripSightingDto'
import { makeBirdStyles } from '@/styles/birdStyles'
import { Pressable, Text, View } from 'react-native'

interface LikelyBirdItemProps {
  bird: ReserveBirdDto
  /** How it's been found here, if it has */
  method?: SightingMethod
  /** January is 0 */
  month: number
  onPress: () => void
}

export default function LikelyBirdItem({ bird, method, month, onPress }: LikelyBirdItemProps) {
  const styles = useThemedStyles(makeBirdStyles)

  return (
    <Pressable onPress={onPress} role="button" style={({ pressed }) => [styles.item, pressed && styles.itemPressed]}>
      <BirdPhoto code={bird.code} name={bird.name} size={56} look={method} />
      <View style={styles.itemText}>
        <Text style={styles.itemName}>{bird.name}</Text>
        <Text style={styles.itemTip}>{bird.tip}</Text>
      </View>
      <Likelihood frequency={bird.monthlyFrequency[month]} />
    </Pressable>
  )
}
