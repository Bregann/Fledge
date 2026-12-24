import BirdSightingItem from '@/components/birds/BirdSightingItem'
import Button from '@/components/common/Button'
import { tallyBird } from '@/helpers/trips/statsHelper'
import { formatNumber } from '@/helpers/ui/wordsHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { TripPhoto } from '@/interfaces/TripPhoto'
import { TripDto } from '@/interfaces/api/trips/TripDto'
import { makeBirdStyles } from '@/styles/birdStyles'
import { useState } from 'react'
import { Text, View } from 'react-native'

interface BirdSightingsProps {
  code: string
  /** All of their trips, the latest first */
  trips: TripDto[]
  /** Their photos of this bird */
  photos: TripPhoto[]
  reserveName: (_id: number) => string
  onSelect: (_trip: TripDto) => void
}

const SHORT_LIST = 5

/** When and where they've found this bird */
export default function BirdSightings({ code, trips, photos, reserveName, onSelect }: BirdSightingsProps) {
  const styles = useThemedStyles(makeBirdStyles)
  const [showAll, setShowAll] = useState(false)
  const { count, tripCount } = tallyBird(code, trips)
  const sightings = trips.flatMap((trip) => trip.sightings.filter((sighting) => sighting.code === code).map((sighting) => ({ trip, sighting })))

  return (
    <View style={styles.section}>
      <View>
        <Text style={styles.sectionTitle} role="heading" aria-level={2}>Your sightings</Text>
        {tripCount > 1 && <Text style={styles.sectionHint}>{`${formatNumber(count)} counted, over ${tripCount} trips`}</Text>}
      </View>
      {sightings.length === 0
        ? <Text style={styles.sectionHint}>You haven&apos;t found one yet.</Text>
        : (
          <View style={styles.card}>
            {(showAll ? sightings : sightings.slice(0, SHORT_LIST)).map(({ trip, sighting }) => (
              <BirdSightingItem key={trip.id} sighting={sighting} hasPhoto={photos.some((photo) => photo.tripId === trip.id)} reserveName={reserveName(trip.reserveId)} onPress={() => onSelect(trip)} />
            ))}
          </View>
        )}
      {sightings.length > SHORT_LIST && <Button label={showAll ? 'Show fewer' : `Show all ${sightings.length}`} onPress={() => setShowAll(!showAll)} />}
    </View>
  )
}
