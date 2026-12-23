import Button from '@/components/common/Button'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makePhotoStyles } from '@/styles/photoStyles'
import { Text, View } from 'react-native'

interface ChoosePhotoProps {
  /** Whether there's a camera to open from here */
  canTake: boolean
  /** One's being opened, which takes a moment for a big one */
  isOpening: boolean
  onTake: () => void
  onChoose: () => void
}

export default function ChoosePhoto({ canTake, isOpening, onTake, onChoose }: ChoosePhotoProps) {
  const styles = useThemedStyles(makePhotoStyles)

  return (
    <View style={styles.choices}>
      <Text style={styles.hint}>Only you see your photos. Fledge doesn&apos;t keep where they were taken.</Text>
      {canTake && <Button label="Take a photo" icon="camera" variant="primary" size="large" disabled={isOpening} onPress={onTake} />}
      <Button label="Choose a photo" variant={canTake ? 'soft' : 'primary'} size="large" loading={isOpening} onPress={onChoose} />
    </View>
  )
}
