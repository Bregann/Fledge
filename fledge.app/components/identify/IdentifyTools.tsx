import Button from '@/components/common/Button'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeIdentifyStyles } from '@/styles/identifyStyles'
import { View } from 'react-native'

interface IdentifyToolsProps {
  onPhoto: () => void
  /** Without this there's no button for it */
  onListen?: () => void
}

/** The ways to work out a bird without answering any questions */
export default function IdentifyTools({ onPhoto, onListen }: IdentifyToolsProps) {
  const styles = useThemedStyles(makeIdentifyStyles)

  return (
    <View style={styles.pair}>
      <Button label="Use a photo" icon="camera" size="large" onPress={onPhoto} style={styles.pairButton} />
      {onListen && <Button label="Listen" icon="sound" size="large" onPress={onListen} style={styles.pairButton} />}
    </View>
  )
}
