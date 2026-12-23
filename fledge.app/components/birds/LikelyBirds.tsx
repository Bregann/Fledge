import LikelyBirdItem from '@/components/birds/LikelyBirdItem'
import Button from '@/components/common/Button'
import IconButton from '@/components/common/IconButton'
import { FoundBirds } from '@/helpers/trips/collectionHelper'
import { listLikelyBirds } from '@/helpers/ui/likelihoodHelper'
import { currentMonth, monthNames, moveMonth } from '@/helpers/ui/monthHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { ReserveBirdDto } from '@/interfaces/api/birds/ReserveBirdDto'
import { makeBirdStyles } from '@/styles/birdStyles'
import { useState } from 'react'
import { Text, View } from 'react-native'

interface LikelyBirdsProps {
  birds: ReserveBirdDto[]
  /** What's been found at this reserve */
  found: FoundBirds
  onSelect: (_bird: ReserveBirdDto) => void
}

const SHORT_LIST = 8

/** What someone could find at a reserve this month, or in any other month to plan a trip */
export default function LikelyBirds({ birds, found, onSelect }: LikelyBirdsProps) {
  const styles = useThemedStyles(makeBirdStyles)
  const [month, setMonth] = useState(currentMonth)
  const [showAll, setShowAll] = useState(false)
  const likely = listLikelyBirds(birds, month)
  const isNow = month === currentMonth()
  const previous = moveMonth(month, -1)
  const next = moveMonth(month, 1)

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionTitles}>
          <Text style={styles.sectionTitle} role="heading" aria-level={2}>{isNow ? 'Likely now' : `Likely in ${monthNames[month]}`}</Text>
          <Text style={styles.sectionHint}>{isNow ? `What people have found in ${monthNames[month]}` : `What people have found in past years`}</Text>
        </View>
        <IconButton icon="chevronLeft" label={`Show ${monthNames[previous]}`} onPress={() => setMonth(previous)} />
        <IconButton icon="chevronRight" label={`Show ${monthNames[next]}`} onPress={() => setMonth(next)} />
      </View>
      {likely.length === 0
        ? <Text style={styles.sectionHint}>Nobody has reported a bird here in {monthNames[month]}.</Text>
        : (
          <View style={styles.card}>
            {(showAll ? likely : likely.slice(0, SHORT_LIST)).map((bird) => (
              <LikelyBirdItem key={bird.code} bird={bird} method={found.get(bird.code)?.method} month={month} onPress={() => onSelect(bird)} />
            ))}
          </View>
        )}
      {likely.length > SHORT_LIST && <Button label={showAll ? 'Show fewer' : `Show all ${likely.length}`} onPress={() => setShowAll(!showAll)} />}
    </View>
  )
}
