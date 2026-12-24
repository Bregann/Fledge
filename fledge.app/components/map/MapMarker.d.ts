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
  /**
   * The same as what's inside does when it's pressed. Android's map keeps touches to itself, so a Pressable on a marker never gets
   * them there (only a screen reader's), and the map passes the press on through this instead. Browsers don't need it
   */
  onPress?: () => void
  children: ReactElement
}

/** Puts a view on a MapCanvas, moving with the map */
export default function MapMarker(_props: MapMarkerProps): ReactNode
