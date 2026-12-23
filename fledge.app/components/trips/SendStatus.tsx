import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeTripStyles } from '@/styles/tripStyles'
import { Text, View } from 'react-native'

interface SendStatusProps {
  /** Changes the server hasn't got yet */
  waitingCount: number
  /** The last try didn't get through. Until then, waiting is only a moment and not worth mentioning */
  isCutOff: boolean
  /** Why the server wouldn't take a trip or a photo */
  problem: string | null
}

/** Says when what they've found is only on this device */
export default function SendStatus({ waitingCount, isCutOff, problem }: SendStatusProps) {
  const styles = useThemedStyles(makeTripStyles)

  if (problem === null && (!isCutOff || waitingCount === 0)) {
    return null
  }

  return (
    <View style={styles.status} role="status">
      <Text style={styles.statusText}>
        {problem === null
          ? "No signal. Everything's saved on this device and will be sent when you're back online."
          : `Something is only on this device, because Fledge couldn't take it: ${problem}. Change the trip, or delete the photo and add it again.`}
      </Text>
    </View>
  )
}
