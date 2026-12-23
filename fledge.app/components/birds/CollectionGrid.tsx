import CollectionItem from '@/components/birds/CollectionItem'
import Button from '@/components/common/Button'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { ReserveBirdDto } from '@/interfaces/api/birds/ReserveBirdDto'
import { makeBirdStyles } from '@/styles/birdStyles'
import { useState } from 'react'
import { Text, View } from 'react-native'

interface CollectionGridProps {
  /** The reserve's regulars */
  birds: ReserveBirdDto[]
  onSelect: (_bird: ReserveBirdDto) => void
}

const TILE_WIDTH = 82
const SHORT_ROWS = 3

/** The birds to collect at a reserve */
export default function CollectionGrid({ birds, onSelect }: CollectionGridProps) {
  const styles = useThemedStyles(makeBirdStyles)
  const [width, setWidth] = useState(0)
  const [showAll, setShowAll] = useState(false)
  const columns = Math.max(1, Math.floor(width / TILE_WIDTH))
  const shortList = columns * SHORT_ROWS

  return (
    <View style={styles.section}>
      <View style={styles.sectionTitles}>
        <Text style={styles.sectionTitle} role="heading" aria-level={2}>Collection</Text>
        <Text style={styles.sectionHint}>{`${birds.length} ${birds.length === 1 ? 'bird' : 'birds'} regularly found here`}</Text>
      </View>
      <View style={styles.grid} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        {width > 0 && (showAll ? birds : birds.slice(0, shortList)).map((bird) => (
          <CollectionItem key={bird.code} bird={bird} width={Math.floor(width / columns)} onPress={() => onSelect(bird)} />
        ))}
      </View>
      {width > 0 && birds.length > shortList && (
        <Button label={showAll ? 'Show fewer' : `Show all ${birds.length}`} onPress={() => setShowAll(!showAll)} />
      )}
    </View>
  )
}
