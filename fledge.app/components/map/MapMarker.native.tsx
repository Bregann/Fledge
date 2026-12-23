import type { MapMarkerProps } from '@/components/map/MapMarker'
import { Marker } from '@maplibre/maplibre-react-native'

export default function MapMarker({ id, position, anchorY, raised = false, children }: MapMarkerProps) {
  return (
    <Marker id={id} lngLat={position} anchor="top" offset={[0, -anchorY]} style={{ zIndex: raised ? 1 : 0 }}>
      {children}
    </Marker>
  )
}
