import FoundBadge from '@/components/birds/FoundBadge'
import { formatDate } from '@/helpers/ui/dateHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { TripSightingDto } from '@/interfaces/api/trips/TripSightingDto'
import { makeBirdStyles } from '@/styles/birdStyles'
import { Pressable, Text, View } from 'react-native'

interface BirdSightingItemProps {
  sighting: TripSightingDto
  reserveName: string
  onPress: () => void
}

export default function BirdSightingItem({ sighting, reserveName, onPress }: BirdSightingItemProps) {
  const styles = useThemedStyles(makeBirdStyles)

  return (
    <Pressable onPress={onPress} role="button" style={({ pressed }) => [styles.item, pressed && styles.itemPressed]}>
      <View style={styles.itemText}>
        <Text style={styles.itemName}>{reserveName}</Text>
        <Text style={styles.itemTip}>{formatDate(sighting.foundAt)}{sighting.count > 1 && `, ${sighting.count} of them`}</Text>
      </View>
      <FoundBadge method={sighting.method} isInline />
    </Pressable>
  )
}
