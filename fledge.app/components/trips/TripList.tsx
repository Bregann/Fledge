import Button from '@/components/common/Button'
import TripItem from '@/components/trips/TripItem'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { TripDto } from '@/interfaces/api/trips/TripDto'
import { makeTripStyles } from '@/styles/tripStyles'
import { useState } from 'react'
import { Text, View } from 'react-native'

interface TripListProps {
  /** The latest first */
  trips: TripDto[]
  /** Left out on a reserve's own page, where they're all the same */
  reserveName?: (_id: number) => string
  onSelect: (_trip: TripDto) => void
}

const SHORT_LIST = 5

export default function TripList({ trips, reserveName, onSelect }: TripListProps) {
  const styles = useThemedStyles(makeTripStyles)
  const [showAll, setShowAll] = useState(false)

  if (trips.length === 0) {
    return null
  }

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} role="heading" aria-level={2}>Your trips</Text>
      <View style={styles.card}>
        {(showAll ? trips : trips.slice(0, SHORT_LIST)).map((trip) => (
          <TripItem key={trip.id} trip={trip} reserveName={reserveName?.(trip.reserveId)} onPress={() => onSelect(trip)} />
        ))}
      </View>
      {trips.length > SHORT_LIST && <Button label={showAll ? 'Show fewer' : `Show all ${trips.length}`} onPress={() => setShowAll(!showAll)} />}
    </View>
  )
}
