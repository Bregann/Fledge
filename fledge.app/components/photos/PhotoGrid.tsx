import Button from '@/components/common/Button'
import OwnImage from '@/components/photos/OwnImage'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { TripPhoto } from '@/interfaces/TripPhoto'
import { makePhotoStyles } from '@/styles/photoStyles'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'

interface PhotoGridProps {
  title: string
  /** The latest first */
  photos: TripPhoto[]
  /** What goes under each, such as the bird's name */
  caption: (_photo: TripPhoto) => string
  onSelect: (_photo: TripPhoto) => void
}

const LARGEST_TILE = 220
const FEWEST_COLUMNS = 2
const GAP = 10
const SHORT_ROWS = 4

/** Their own photos */
export default function PhotoGrid({ title, photos, caption, onSelect }: PhotoGridProps) {
  const styles = useThemedStyles(makePhotoStyles)
  const [width, setWidth] = useState(0)
  const [showAll, setShowAll] = useState(false)
  const columns = Math.max(FEWEST_COLUMNS, Math.ceil(width / LARGEST_TILE))
  const tileWidth = Math.floor((width - GAP * (columns - 1)) / columns)
  const shortList = columns * SHORT_ROWS

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} role="heading" aria-level={2}>{title}</Text>
      <View style={styles.grid} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        {width > 0 && (showAll ? photos : photos.slice(0, shortList)).map((photo) => (
          <Pressable key={photo.id} onPress={() => onSelect(photo)} role="button" style={({ pressed }) => [styles.tile, { width: tileWidth }, pressed && styles.pressed]}>
            <View aria-hidden>
              <OwnImage uri={photo.source?.small} accessibilityLabel="" contentFit="cover" style={styles.tileImage} />
            </View>
            <Text style={styles.tileCaption} numberOfLines={1}>{caption(photo)}</Text>
          </Pressable>
        ))}
      </View>
      {width > 0 && photos.length > shortList && <Button label={showAll ? 'Show fewer' : `Show all ${photos.length}`} onPress={() => setShowAll(!showAll)} />}
    </View>
  )
}
