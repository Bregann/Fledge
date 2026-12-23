import BirdPhoto from '@/components/birds/BirdPhoto'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { TripSightingDto } from '@/interfaces/api/trips/TripSightingDto'
import { makeTripStyles } from '@/styles/tripStyles'
import { Pressable, Text, View } from 'react-native'

interface TripBirdGridProps {
  sightings: TripSightingDto[]
  /** Codes of the birds that were new to the reserve on this trip */
  newBirds: string[]
  birdName: (_code: string) => string
  onOpen: (_code: string) => void
}

/** Everything found on a trip, new birds first */
export default function TripBirdGrid({ sightings, newBirds, birdName, onOpen }: TripBirdGridProps) {
  const styles = useThemedStyles(makeTripStyles)
  const isNew = (sighting: TripSightingDto) => newBirds.includes(sighting.code)
  const inOrder = [...sightings.filter(isNew), ...sightings.filter((sighting) => !isNew(sighting))]

  return (
    <View style={styles.foundGrid}>
      {inOrder.map((sighting) => {
        const name = birdName(sighting.code)
        const amount = sighting.count === 1 ? sighting.method : `${sighting.count} ${sighting.method.toLowerCase()}`

        return (
          <Pressable
            key={sighting.code}
            onPress={() => onOpen(sighting.code)}
            role="button"
            style={({ pressed }) => [styles.found, pressed && styles.pressed]}
          >
            <BirdPhoto code={sighting.code} name={name} size={64} look={sighting.method} />
            <View>
              <Text style={styles.foundName}>{name}</Text>
              <Text style={styles.foundCount}>{amount}</Text>
              {isNew(sighting) && <Text style={[styles.foundCount, styles.birdNew]}>New</Text>}
            </View>
          </Pressable>
        )
      })}
    </View>
  )
}
