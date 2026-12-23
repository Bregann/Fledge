import Button from '@/components/common/Button'
import NewBird from '@/components/game/NewBird'
import { useTrips } from '@/context/tripContext'
import { measureFind } from '@/helpers/game/findHelper'
import { describeRarity } from '@/helpers/game/rarityHelper'
import { reserveBirdsQuery } from '@/helpers/api/queryHelper'
import { setMethod } from '@/helpers/trips/tripChanges'
import { useCollected } from '@/hooks/game/useCollected'
import { useChangeTrip } from '@/hooks/trips/useChangeTrip'
import { useNames } from '@/hooks/ui/useNames'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeGameStyles } from '@/styles/gameStyles'
import { useQuery } from '@tanstack/react-query'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { ScrollView } from 'react-native'

/** After working out a new bird, or ticking one that finished something. The one full blue page, so AppShell takes the tabs away */
export default function FoundScreen() {
  const styles = useThemedStyles(makeGameStyles)
  const router = useRouter()
  const { trip: tripId, bird: code } = useLocalSearchParams<{ trip: string, bird: string }>()
  const { trips } = useTrips()
  const { birdName, reserveName } = useNames()
  const trip = trips.find((existing) => existing.id === tripId)
  const collected = useCollected(trip?.reserveId)
  const { data: reserveBirds } = useQuery({ ...reserveBirdsQuery(trip?.reserveId ?? 0), enabled: trip !== undefined })
  const { change } = useChangeTrip(trip)

  // Neither is there for a moment after it's ticked, or at all once the bird's been taken off
  const sighting = trip?.sightings.find((existing) => existing.code === code)
  const atReserve = reserveBirds?.birds.find((bird) => bird.code === code)

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/trip'))

  return (
    <ScrollView style={styles.eventPage} contentContainerStyle={styles.eventContent}>
      {trip && sighting && (
        <NewBird
          code={code}
          name={birdName(code)}
          reserveName={reserveName(trip.reserveId)}
          find={measureFind(trip, code, collected)}
          rarity={atReserve ? describeRarity(atReserve.monthlyFrequency) : null}
          method={sighting.method}
          photo={collected.photos.find((photo) => photo.tripId === trip.id && photo.code === code) ?? null}
          onMethodChange={(method) => change((current) => setMethod(current, code, method))}
          onAddPhoto={() => router.push({ pathname: '/photo/new', params: { trip: trip.id, bird: code } })}
        />
      )}
      <Button label="Back to the trip" size="large" variant="eventPlain" onPress={goBack} />
    </ScrollView>
  )
}
