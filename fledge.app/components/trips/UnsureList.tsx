import Icon from '@/components/common/Icon'
import { useTheme } from '@/context/themeContext'
import { formatTime } from '@/helpers/ui/dateHelper'
import { describeUnsure } from '@/helpers/ui/identifyHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { UnsureSightingDto } from '@/interfaces/api/trips/UnsureSightingDto'
import { makeTripStyles } from '@/styles/tripStyles'
import { Pressable, Text, View } from 'react-native'

interface UnsureListProps {
  unsure: UnsureSightingDto[]
  birdName: (_code: string) => string
  onSelect: (_unsure: UnsureSightingDto) => void
}

/** Birds they saved to work out later. Nothing at all if there aren't any */
export default function UnsureList({ unsure, birdName, onSelect }: UnsureListProps) {
  const styles = useThemedStyles(makeTripStyles)
  const { theme } = useTheme()

  if (unsure.length === 0) {
    return null
  }

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} role="heading" aria-level={2}>Not sure yet</Text>
      <View style={styles.card}>
        {unsure.map((bird) => (
          <Pressable key={bird.id} onPress={() => onSelect(bird)} role="button" style={({ pressed }) => [styles.trip, pressed && styles.tripPressed]}>
            <View style={styles.tripText}>
              <Text style={styles.tripName}>{describeUnsure(bird, birdName)}</Text>
              <Text style={styles.tripWhen}>Saved at {formatTime(bird.foundAt)}</Text>
            </View>
            <Text style={styles.unsureAction}>Work it out</Text>
            <Icon name="chevronRight" size={20} colour={theme.colours.muted} />
          </Pressable>
        ))}
      </View>
    </View>
  )
}
