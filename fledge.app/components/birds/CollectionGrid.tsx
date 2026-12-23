import CollectionItem from '@/components/birds/CollectionItem'
import Button from '@/components/common/Button'
import SegmentedControl from '@/components/common/SegmentedControl'
import { FoundBirds } from '@/helpers/trips/collectionHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { ReserveBirdDto } from '@/interfaces/api/birds/ReserveBirdDto'
import { makeBirdStyles } from '@/styles/birdStyles'
import { useState } from 'react'
import { Text, View } from 'react-native'

interface CollectionGridProps {
  title: string
  hint: string
  birds: ReserveBirdDto[]
  /** What's been found at this reserve */
  found: FoundBirds
  onSelect: (_bird: ReserveBirdDto) => void
}

type Shown = 'all' | 'found' | 'missing'

const TILE_WIDTH = 82
const SHORT_ROWS = 3

/** Some of a reserve's birds as cards, found or still to find */
export default function CollectionGrid({ title, hint, birds, found, onSelect }: CollectionGridProps) {
  const styles = useThemedStyles(makeBirdStyles)
  const [width, setWidth] = useState(0)
  const [showAll, setShowAll] = useState(false)
  const [chosen, setChosen] = useState<Shown>('all')
  const columns = Math.max(1, Math.floor(width / TILE_WIDTH))
  const shortList = columns * SHORT_ROWS

  const foundBirds = birds.filter((bird) => found.has(bird.code))
  // Nothing to choose between until some are found and some aren't
  const canChoose = foundBirds.length > 0 && foundBirds.length < birds.length
  const lists: Record<Shown, ReserveBirdDto[]> = { all: birds, found: foundBirds, missing: birds.filter((bird) => !found.has(bird.code)) }
  const shown = lists[canChoose ? chosen : 'all']

  return (
    <View style={styles.section}>
      <View style={styles.sectionTitles}>
        <Text style={styles.sectionTitle} role="heading" aria-level={2}>{title}</Text>
        <Text style={styles.sectionHint}>{hint}</Text>
      </View>
      {canChoose && (
        <SegmentedControl
          label="Birds to show"
          options={[{ value: 'all', label: 'All' }, { value: 'found', label: 'Found' }, { value: 'missing', label: 'To find' }]}
          value={chosen}
          onChange={setChosen}
        />
      )}
      <View style={styles.grid} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        {width > 0 && (showAll ? shown : shown.slice(0, shortList)).map((bird) => (
          <CollectionItem key={bird.code} bird={bird} method={found.get(bird.code)?.method} width={Math.floor(width / columns)} onPress={() => onSelect(bird)} />
        ))}
      </View>
      {width > 0 && shown.length > shortList && (
        <Button label={showAll ? 'Show fewer' : `Show all ${shown.length}`} onPress={() => setShowAll(!showAll)} />
      )}
    </View>
  )
}
