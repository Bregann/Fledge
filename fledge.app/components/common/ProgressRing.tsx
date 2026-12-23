import Ring from '@/components/common/Ring'
import { useTheme } from '@/context/themeContext'
import { ReactNode } from 'react'

interface ProgressRingProps {
  size: number
  thickness: number
  photographed: number
  seen: number
  heard: number
  total: number
  /** On a disc of the main colour, such as a selected pin */
  isOnPrimary?: boolean
  /** In the middle */
  children?: ReactNode
}

/** How much of a collection is found: photographed first, then seen, then heard */
export default function ProgressRing({ size, thickness, photographed, seen, heard, total, isOnPrimary = false, children }: ProgressRingProps) {
  const { theme: { colours } } = useTheme()

  return (
    <Ring
      size={size}
      thickness={thickness}
      total={total}
      track={isOnPrimary ? colours.ringTrackSelected : colours.ringTrack}
      arcs={[
        { count: photographed, colour: isOnPrimary ? colours.onPrimary : colours.photographed },
        { count: seen, colour: isOnPrimary ? colours.onPrimary : colours.seen },
        { count: heard, colour: isOnPrimary ? colours.onPrimary : colours.heard },
      ]}
    >
      {children}
    </Ring>
  )
}
