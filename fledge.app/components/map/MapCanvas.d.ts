// Metro picks MapCanvas.native.tsx / MapCanvas.web.tsx; this declaration is what TypeScript sees
import { MapBoundary, MapBounds, MapFocus, MapRegion } from '@/interfaces/Map'
import { ReactNode } from 'react'

export interface MapCanvasProps {
  initialBounds: MapBounds
  /** Where to move to next */
  focus?: MapFocus | null
  /** A reserve to outline */
  boundary?: MapBoundary | null
  /** False for a picture of a map, so scrolling a page doesn't get caught in it */
  interactive?: boolean
  /** Called at the start, and each time the map stops moving */
  onRegionChange?: (_region: MapRegion) => void
  /** A press on the map itself, not on a marker */
  onPress?: () => void
  /** MapMarkers */
  children?: ReactNode
}

/** The map and nothing else: MapLibre with Fledge's style. Fills its parent. Show MapAttribution with it */
export default function MapCanvas(_props: MapCanvasProps): ReactNode
