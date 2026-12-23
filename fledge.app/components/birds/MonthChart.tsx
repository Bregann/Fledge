import { describeLikelihood } from '@/helpers/ui/likelihoodHelper'
import { monthNames } from '@/helpers/ui/monthHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeBirdStyles } from '@/styles/birdStyles'
import { Text, View } from 'react-native'

interface MonthChartProps {
  /** January first */
  monthlyFrequency: number[]
  /** The month to pick out. January is 0 */
  month: number
}

/** When in the year a bird is about. The bars are compared with its own best month, so a scarce bird's year still shows */
export default function MonthChart({ monthlyFrequency, month }: MonthChartProps) {
  const styles = useThemedStyles(makeBirdStyles)
  const highest = Math.max(1, ...monthlyFrequency)
  const label = monthlyFrequency.map((frequency, index) => `${monthNames[index]}: ${describeLikelihood(frequency).toLowerCase()}`).join(', ')

  return (
    <View style={styles.chart} role="img" aria-label={label}>
      {monthlyFrequency.map((frequency, index) => (
        <View key={monthNames[index]} style={styles.chartMonth}>
          <View style={styles.chartColumn}>
            <View style={[styles.chartBar, index === month && styles.chartBarCurrent, { height: `${(frequency / highest) * 100}%` }]} />
          </View>
          <Text style={[styles.chartLabel, index === month && styles.chartLabelCurrent]}>{monthNames[index].charAt(0)}</Text>
        </View>
      ))}
    </View>
  )
}
