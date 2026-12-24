import { monthNames } from '@/helpers/ui/monthHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { CHART_BAR_HEIGHT, makeCollectionStyles } from '@/styles/collectionStyles'
import { Text, View } from 'react-native'

interface BirdsByMonthProps {
  /** Different birds, January first */
  counts: number[]
}

export default function BirdsByMonth({ counts }: BirdsByMonthProps) {
  const styles = useThemedStyles(makeCollectionStyles)
  const highest = Math.max(1, ...counts)

  return (
    <View style={styles.chart} role="img" aria-label={counts.map((count, month) => `${monthNames[month]}: ${count}`).join(', ')}>
      {counts.map((count, month) => (
        <View key={monthNames[month]} style={styles.chartMonth}>
          <View style={styles.chartColumn}>
            {count > 0 && <Text style={styles.chartValue}>{count}</Text>}
            <View style={[styles.chartBar, { height: (count / highest) * CHART_BAR_HEIGHT }]} />
          </View>
          <Text style={styles.chartLabel}>{monthNames[month].charAt(0)}</Text>
        </View>
      ))}
    </View>
  )
}
