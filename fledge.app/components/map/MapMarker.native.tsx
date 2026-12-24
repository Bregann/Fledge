import type { MapMarkerProps } from '@/components/map/MapMarker'
import { Marker, MarkerEvent } from '@maplibre/maplibre-react-native'
import { NativeSyntheticEvent } from 'react-native'

export default function MapMarker({ id, position, anchorY, raised = false, onPress, children }: MapMarkerProps) {
  const press = (event: NativeSyntheticEvent<MarkerEvent>) => {
    // Otherwise it goes on to the map's own onPress, which is for a press away from any marker
    event.stopPropagation()
    onPress?.()
  }

  return (
    <Marker id={id} lngLat={position} anchor="top" offset={[0, -anchorY]} style={{ zIndex: raised ? 1 : 0 }} onPress={onPress && press}>
      {children}
    </Marker>
  )
}
