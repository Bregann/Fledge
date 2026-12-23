import LifeListItem from '@/components/collection/LifeListItem'
import Button from '@/components/common/Button'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { FoundBird } from '@/interfaces/FoundBird'
import { makeCollectionStyles } from '@/styles/collectionStyles'
import { useState } from 'react'
import { Text, View } from 'react-native'

interface LifeListProps {
  /** The newest first */
  birds: FoundBird[]
  birdName: (_code: string) => string
  reserveName: (_id: number) => string
  onSelect: (_bird: FoundBird) => void
}

const SHORT_LIST = 20

/** Every bird they've ever found, once each */
export default function LifeList({ birds, birdName, reserveName, onSelect }: LifeListProps) {
  const styles = useThemedStyles(makeCollectionStyles)
  const [showAll, setShowAll] = useState(false)

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} role="heading" aria-level={2}>Newest first</Text>
      <View style={styles.card}>
        {(showAll ? birds : birds.slice(0, SHORT_LIST)).map((bird) => (
          <LifeListItem key={bird.code} bird={bird} name={birdName(bird.code)} reserveName={reserveName(bird.reserveId)} onPress={() => onSelect(bird)} />
        ))}
      </View>
      {birds.length > SHORT_LIST && <Button label={showAll ? 'Show fewer' : `Show all ${birds.length}`} onPress={() => setShowAll(!showAll)} />}
    </View>
  )
}
