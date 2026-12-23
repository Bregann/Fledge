import { ReactNode } from 'react'
import Svg, { Circle, Path } from 'react-native-svg'

export type IconName = 'map' | 'trip' | 'collection' | 'person' | 'chevronLeft' | 'signOut'

interface IconProps {
  name: IconName
  size?: number
  colour: string
}

// Line icons on a 24 × 24 grid, sharing one stroke style
const shapes: Record<IconName, ReactNode> = {
  map: <Path d="m3 6 6-2.5 6 2.5 6-2.5V18l-6 2.5L9 18l-6 2.5zM9 3.5V18M15 6v14.5" />,
  // Binoculars
  trip: <><Circle cx={6.5} cy={16} r={4} /><Circle cx={17.5} cy={16} r={4} /><Path d="M10.5 15.5h3M3.2 13.8 6 5h3l1.3 9.5M20.8 13.8 18 5h-3l-1.3 9.5" /></>,
  // A ring within a ring
  collection: <><Circle cx={12} cy={12} r={9} /><Circle cx={12} cy={12} r={4.5} /></>,
  person: <><Circle cx={12} cy={8.5} r={4} /><Path d="M4.5 20c1-4 4-6 7.5-6s6.5 2 7.5 6" /></>,
  chevronLeft: <Path d="m15 6-6 6 6 6" />,
  signOut: <Path d="M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5M15 8l4 4-4 4M19 12H9" />,
}

export default function Icon({ name, size = 24, colour }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={colour} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      {shapes[name]}
    </Svg>
  )
}
