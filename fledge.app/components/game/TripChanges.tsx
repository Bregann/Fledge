import Button from '@/components/common/Button'
import TripChangeItem from '@/components/game/TripChangeItem'
import { TripChange } from '@/helpers/game/tripSummaryHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeGameStyles } from '@/styles/gameStyles'
import { useState } from 'react'
import { Text, View } from 'react-native'

interface TripChangesProps {
  /** Nothing shows if there are none */
  changes: TripChange[]
  birdName: (_code: string) => string
  onOpen: (_code: string) => void
}

const SHORT_LIST = 5

/** The birds a trip added to the collection, or improved */
export default function TripChanges({ changes, birdName, onOpen }: TripChangesProps) {
  const styles = useThemedStyles(makeGameStyles)
  const [showAll, setShowAll] = useState(false)

  if (changes.length === 0) {
    return null
  }

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} role="heading" aria-level={2}>What changed</Text>
      <View style={styles.card}>
        {(showAll ? changes : changes.slice(0, SHORT_LIST)).map((change) => (
          <TripChangeItem key={change.bird.code} change={change} name={birdName(change.bird.code)} onPress={() => onOpen(change.bird.code)} />
        ))}
      </View>
      {changes.length > SHORT_LIST && <Button label={showAll ? 'Show fewer changes' : `Show all ${changes.length} changes`} onPress={() => setShowAll(!showAll)} />}
    </View>
  )
}
