import Button from '@/components/common/Button'
import SoundPicture from '@/components/sounds/SoundPicture'
import { SoundSlice } from '@/helpers/sounds/soundPicture'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeSoundStyles } from '@/styles/soundStyles'
import { View } from 'react-native'

interface ListeningPanelProps {
  slices: SoundSlice[]
  /** The birds heard, and how many seconds ago they last called */
  calls: { name: string, ago: number }[]
  isPaused: boolean
  onPause: () => void
  onCarryOn: () => void
  /** Without this there's no button for it */
  onDone?: () => void
}

/** What the microphone's hearing, and its controls */
export default function ListeningPanel({ slices, calls, isPaused, onPause, onCarryOn, onDone }: ListeningPanelProps) {
  const styles = useThemedStyles(makeSoundStyles)

  return (
    <View style={styles.section}>
      <SoundPicture slices={slices} calls={calls} />
      <View style={styles.controls}>
        <Button label={isPaused ? 'Carry on' : 'Pause'} size="large" onPress={isPaused ? onCarryOn : onPause} style={styles.control} />
        {onDone && <Button label="Done" variant="primary" size="large" onPress={onDone} style={styles.control} />}
      </View>
    </View>
  )
}
