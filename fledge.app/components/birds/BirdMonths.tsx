import MonthChart from '@/components/birds/MonthChart'
import { describeRarity } from '@/helpers/game/rarityHelper'
import { describeMonth } from '@/helpers/ui/likelihoodHelper'
import { currentMonth } from '@/helpers/ui/monthHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeBirdStyles } from '@/styles/birdStyles'
import { Text, View } from 'react-native'

interface BirdMonthsProps {
  reserveName: string
  monthlyFrequency: number[]
  isSensitive: boolean
}

/** When to look for a bird at a reserve */
export default function BirdMonths({ reserveName, monthlyFrequency, isSensitive }: BirdMonthsProps) {
  const styles = useThemedStyles(makeBirdStyles)
  const month = currentMonth()

  return (
    <View style={styles.section}>
      <View style={styles.sectionTitles}>
        <Text style={styles.sectionTitle} role="heading" aria-level={2}>{`When to look at ${reserveName}`}</Text>
        <Text style={styles.sectionHint}>{`${describeRarity(monthlyFrequency)}. ${describeMonth(monthlyFrequency, month, isSensitive)}`}</Text>
      </View>
      <View style={[styles.card, styles.chartCard]}>
        <MonthChart monthlyFrequency={monthlyFrequency} month={month} />
        <Text style={styles.source}>How often people report one, compared with its best month. From the last ten years of GBIF records.</Text>
      </View>
    </View>
  )
}
