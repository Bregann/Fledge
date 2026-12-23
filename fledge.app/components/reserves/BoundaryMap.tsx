import MapAttribution from '@/components/map/MapAttribution'
import MapCanvas from '@/components/map/MapCanvas'
import { boundsOf } from '@/helpers/geo/boundaryHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { MapBoundary } from '@/interfaces/Map'
import { makeReserveStyles } from '@/styles/reserveStyles'
import { useMemo } from 'react'
import { View } from 'react-native'

interface BoundaryMapProps {
  name: string
  boundary: MapBoundary
}

/** A still map of one reserve, outlined */
export default function BoundaryMap({ name, boundary }: BoundaryMapProps) {
  const styles = useThemedStyles(makeReserveStyles)
  const bounds = useMemo(() => boundsOf(boundary), [boundary])

  return (
    <View style={styles.boundaryMap}>
      <View style={styles.boundaryMapCanvas} role="img" aria-label={`Map of ${name}`}>
        <MapCanvas initialBounds={bounds} boundary={boundary} interactive={false} />
      </View>
      <MapAttribution />
    </View>
  )
}
