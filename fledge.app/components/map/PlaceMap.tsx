import Icon from '@/components/common/Icon'
import MapAttribution from '@/components/map/MapAttribution'
import MapCanvas from '@/components/map/MapCanvas'
import { useTheme } from '@/context/themeContext'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { MapBoundary, MapBounds, MapFocus, MapRegion } from '@/interfaces/Map'
import { makeMapStyles } from '@/styles/mapStyles'
import { ReactNode } from 'react'
import { View } from 'react-native'

interface PlaceMapProps {
  initialBounds: MapBounds
  focus: MapFocus | null
  /** The area they're thinking of */
  boundary: MapBoundary | null
  /** The middle of the map is the place being chosen */
  isChoosing: boolean
  /** Clears something over the bottom of the map */
  attributionBottom?: number
  onRegionChange: (_region: MapRegion) => void
  /** A button in the corner */
  children?: ReactNode
}

/** A map for pointing at a place: they move it until the cross is there */
export default function PlaceMap({ initialBounds, focus, boundary, isChoosing, attributionBottom, onRegionChange, children }: PlaceMapProps) {
  const styles = useThemedStyles(makeMapStyles)
  const { theme } = useTheme()

  return (
    <View style={styles.mapArea}>
      <MapCanvas initialBounds={initialBounds} focus={focus} boundary={boundary} onRegionChange={onRegionChange} />
      {isChoosing && (
        <View style={styles.cross} role="img" aria-label="The middle of the map">
          <View style={styles.crossDisc}><Icon name="plus" size={22} colour={theme.colours.primary} strokeWidth={3} /></View>
        </View>
      )}
      <MapAttribution bottom={attributionBottom} />
      {children !== undefined && <View style={styles.mapButton}>{children}</View>}
    </View>
  )
}
