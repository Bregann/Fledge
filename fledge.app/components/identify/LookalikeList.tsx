import LookalikeItem from '@/components/identify/LookalikeItem'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { LookalikesDto } from '@/interfaces/api/birds/LookalikesDto'
import { makeIdentifyStyles } from '@/styles/identifyStyles'
import { Text, View } from 'react-native'

interface LookalikeListProps {
  title: string
  pairs: LookalikesDto[]
  birdName: (_code: string) => string
  /** On the first bird's own page, where only the others need naming */
  onlySecond?: boolean
  onSelect: (_pair: LookalikesDto) => void
}

/** Birds worth checking against each other. Nothing at all if there aren't any */
export default function LookalikeList({ title, pairs, birdName, onlySecond, onSelect }: LookalikeListProps) {
  const styles = useThemedStyles(makeIdentifyStyles)

  if (pairs.length === 0) {
    return null
  }

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} role="heading" aria-level={2}>{title}</Text>
      <View style={styles.card}>
        {pairs.map((pair) => <LookalikeItem key={`${pair.first} ${pair.second}`} pair={pair} birdName={birdName} onlySecond={onlySecond} onPress={() => onSelect(pair)} />)}
      </View>
    </View>
  )
}
