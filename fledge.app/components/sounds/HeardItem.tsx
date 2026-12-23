import BirdPhoto from '@/components/birds/BirdPhoto'
import Button from '@/components/common/Button'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { ListedSound } from '@/interfaces/ListedSound'
import { makeSoundStyles } from '@/styles/soundStyles'
import { Pressable, Text, View } from 'react-native'

interface HeardItemProps {
  bird: ListedSound
  onPress: () => void
  /** Puts it on the trip, or takes it off again */
  onToggle: () => void
}

/** A bird Fledge thinks it heard. They decide whether it did, so it says what to listen for */
export default function HeardItem({ bird, onPress, onToggle }: HeardItemProps) {
  const styles = useThemedStyles(makeSoundStyles)

  return (
    <View style={styles.bird}>
      <Pressable onPress={onPress} role="button" style={({ pressed }) => [styles.birdDetails, pressed && styles.pressed]}>
        <BirdPhoto code={bird.code} name={bird.name} size={56} />
        <View style={styles.birdText}>
          <View style={styles.birdHeading}>
            <Text style={styles.birdName}>{bird.name}</Text>
            {bird.isNew && <Text style={styles.birdNew}>New</Text>}
            {bird.isCalling && <Text style={styles.birdCalling}>Calling now</Text>}
          </View>
          <Text style={styles.birdSound}>{bird.sureness}. {bird.sound}</Text>
          {bird.note !== null && <Text style={styles.birdSound}>{bird.note}</Text>}
        </View>
      </Pressable>
      {bird.onTrip === 'before' && <Text style={styles.onTrip}>On your trip</Text>}
      {(bird.onTrip === 'no' || bird.onTrip === 'added') && (
        <Button
          label={bird.onTrip === 'added' ? 'Added' : 'Add'}
          accessibleName={bird.onTrip === 'added' ? `${bird.name}, Added. Take it off` : `Add ${bird.name}`}
          variant={bird.onTrip === 'added' ? 'primary' : 'soft'}
          onPress={onToggle}
          style={styles.add}
        />
      )}
    </View>
  )
}
