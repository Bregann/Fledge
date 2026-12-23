import { describeLikelihood } from '@/helpers/ui/likelihoodHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeBirdStyles } from '@/styles/birdStyles'
import { Text, View } from 'react-native'

interface LikelihoodProps {
  /** Out of 100 */
  frequency: number
}

/** The chances of finding a bird: a word, and a bar to compare it with the birds above and below */
export default function Likelihood({ frequency }: LikelihoodProps) {
  const styles = useThemedStyles(makeBirdStyles)

  return (
    <View style={styles.likelihood}>
      <Text style={styles.likelihoodLabel}>{describeLikelihood(frequency)}</Text>
      <View style={styles.likelihoodTrack}>
        <View style={[styles.likelihoodBar, { width: `${frequency}%` }]} />
      </View>
    </View>
  )
}
