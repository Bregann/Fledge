import Icon from '@/components/common/Icon'
import { useTheme } from '@/context/themeContext'
import { formatSpan } from '@/helpers/ui/dateHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { TripDto } from '@/interfaces/api/trips/TripDto'
import { makeTripStyles } from '@/styles/tripStyles'
import { Pressable, Text, View } from 'react-native'

interface TripItemProps {
  trip: TripDto
  /** Left out on the reserve's own page */
  reserveName?: string
  onPress: () => void
}

export default function TripItem({ trip, reserveName, onPress }: TripItemProps) {
  const styles = useThemedStyles(makeTripStyles)
  const { theme } = useTheme()
  const when = formatSpan(trip.startedAt, trip.endedAt)
  const count = `${trip.sightings.length} ${trip.sightings.length === 1 ? 'bird' : 'birds'}`

  return (
    <Pressable onPress={onPress} role="button" style={({ pressed }) => [styles.trip, pressed && styles.tripPressed]}>
      <View style={styles.tripText}>
        <Text style={styles.tripName}>{reserveName ?? when}</Text>
        <Text style={styles.tripWhen}>{reserveName === undefined ? count : when}</Text>
      </View>
      {reserveName !== undefined && <Text style={styles.tripCount}>{count}</Text>}
      <Icon name="chevronRight" size={20} colour={theme.colours.muted} />
    </Pressable>
  )
}
