import BirdPhoto from '@/components/birds/BirdPhoto'
import Icon from '@/components/common/Icon'
import CountInput from '@/components/trips/CountInput'
import { useTheme } from '@/context/themeContext'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { NamedBird } from '@/interfaces/NamedBird'
import { SightingMethod, TripSightingDto } from '@/interfaces/api/trips/TripSightingDto'
import { makeTripStyles } from '@/styles/tripStyles'
import { Pressable, Text, View } from 'react-native'

interface TripBirdItemProps {
  bird: NamedBird
  /** Undefined until it's ticked on this trip */
  sighting: TripSightingDto | undefined
  /** They've added a photo of it to this trip, so it was certainly seen */
  hasPhoto: boolean
  /** It hadn't been found at this reserve before this trip */
  isNew: boolean
  onAdd: (_by: number) => void
  onSetCount: (_count: number) => void
  onSetMethod: (_method: SightingMethod) => void
  /** Opens the bird's page */
  onOpen: () => void
}

/** A bird to tick on a trip: once ticked, how many there were and whether it was seen or only heard */
export default function TripBirdItem({ bird, sighting, hasPhoto, isNew, onAdd, onSetCount, onSetMethod, onOpen }: TripBirdItemProps) {
  const styles = useThemedStyles(makeTripStyles)
  const { theme } = useTheme()
  const isHeard = sighting?.method === 'Heard'
  const name = <Text style={styles.birdName}>{bird.name}{sighting && isNew && <Text style={styles.birdNew}>  New</Text>}</Text>

  return (
    <View style={styles.bird}>
      <Pressable onPress={onOpen} role="button" aria-label={`About ${bird.name}`} style={({ pressed }) => pressed && styles.pressed}>
        <BirdPhoto code={bird.code} name={bird.name} size={50} look={sighting && hasPhoto ? 'Photographed' : sighting?.method} />
      </Pressable>
      {sighting && !hasPhoto
        ? (
          <Pressable
            onPress={() => onSetMethod(isHeard ? 'Seen' : 'Heard')}
            role="button"
            style={({ pressed }) => [styles.birdText, pressed && styles.pressed]}
          >
            {name}
            <Text style={styles.birdTip}>{isHeard ? 'Heard. ' : 'Seen. '}<Text style={styles.birdMethodChange}>{isHeard ? 'Saw it?' : 'Only heard?'}</Text></Text>
          </Pressable>
        )
        : (
          <View style={styles.birdText}>
            {name}
            <Text style={styles.birdTip} numberOfLines={1}>{sighting ? 'Photographed.' : bird.tip}</Text>
          </View>
        )}
      <View style={styles.counter}>
        {sighting && (
          <>
            <Pressable onPress={() => onAdd(-1)} role="button" aria-label={sighting.count === 1 ? `Take ${bird.name} off` : `One fewer ${bird.name}`} style={({ pressed }) => [styles.round, pressed && styles.pressed]}>
              <Icon name="minus" size={20} strokeWidth={2.6} colour={theme.colours.link} />
            </Pressable>
            <CountInput name={bird.name} count={sighting.count} onChange={onSetCount} />
          </>
        )}
        <Pressable
          onPress={() => onAdd(1)}
          role="button"
          aria-label={sighting ? `One more ${bird.name}` : `Add ${bird.name}`}
          style={({ pressed }) => [styles.round, sighting ? styles.addButtonTicked : styles.addButton, pressed && styles.pressed]}
        >
          <Icon name="plus" size={20} strokeWidth={2.6} colour={sighting ? theme.colours.onPrimary : theme.colours.link} />
        </Pressable>
      </View>
    </View>
  )
}
