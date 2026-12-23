import BirdPhoto from '@/components/birds/BirdPhoto'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { TripPhoto } from '@/interfaces/TripPhoto'
import { TripSightingDto } from '@/interfaces/api/trips/TripSightingDto'
import { makeTripStyles } from '@/styles/tripStyles'
import { Pressable, Text, View } from 'react-native'

interface TripBirdGridProps {
  sightings: TripSightingDto[]
  /** Their photos from this trip */
  photos: TripPhoto[]
  /** Codes of the birds that were new to the reserve on this trip */
  newBirds: string[]
  birdName: (_code: string) => string
  onOpen: (_code: string) => void
}

/** Everything found on a trip, new birds first */
export default function TripBirdGrid({ sightings, photos, newBirds, birdName, onOpen }: TripBirdGridProps) {
  const styles = useThemedStyles(makeTripStyles)
  const isNew = (sighting: TripSightingDto) => newBirds.includes(sighting.code)
  const inOrder = [...sightings.filter(isNew), ...sightings.filter((sighting) => !isNew(sighting))]

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} role="heading" aria-level={2}>Everything you found</Text>
      <View style={styles.foundGrid}>
        {inOrder.map((sighting) => {
          const name = birdName(sighting.code)
          const photo = photos.find((existing) => existing.code === sighting.code)
          const amount = sighting.count === 1 ? (photo ? 'Photographed' : sighting.method) : `${sighting.count} ${sighting.method.toLowerCase()}`

          return (
            <Pressable
              key={sighting.code}
              onPress={() => onOpen(sighting.code)}
              role="button"
              style={({ pressed }) => [styles.found, pressed && styles.pressed]}
            >
              <BirdPhoto code={sighting.code} name={name} size={64} look={photo ? 'Photographed' : sighting.method} ownPhoto={photo} />
              <View>
                <Text style={styles.foundName}>{name}</Text>
                <Text style={styles.foundCount}>{amount}</Text>
                {isNew(sighting) && <Text style={[styles.foundCount, styles.birdNew]}>New</Text>}
              </View>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}
