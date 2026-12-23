// Metro picks MapMarker.native.tsx / MapMarker.web.tsx; this declaration is what TypeScript sees
import { LngLat } from '@/interfaces/Map'
import { ReactElement, ReactNode } from 'react'

export interface MapMarkerProps {
  id: string
  position: LngLat
  /** How far down from the child's top edge the position is. Its middle, for something round with a label underneath */
  anchorY: number
  /** Drawn over the others */
  raised?: boolean
  children: ReactElement
}

/** Puts a view on a MapCanvas, moving with the map */
export default function MapMarker(_props: MapMarkerProps): ReactNode
