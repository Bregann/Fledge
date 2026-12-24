import { ReactNode } from 'react'
import Svg, { Circle, Path } from 'react-native-svg'

export type IconName = 'map' | 'trip' | 'collection' | 'person' | 'chevronLeft' | 'chevronRight' | 'signOut' | 'search' | 'locate' | 'close' | 'external' | 'plus' | 'minus' | 'check' | 'sound' | 'camera' | 'bird'

interface IconProps {
  name: IconName
  size?: number
  colour: string
  strokeWidth?: number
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
  chevronRight: <Path d="m9 6 6 6-6 6" />,
  search: <><Circle cx={11} cy={11} r={7} /><Path d="m20 20-3.8-3.8" /></>,
  locate: <><Circle cx={12} cy={12} r={6.5} /><Circle cx={12} cy={12} r={1.5} /><Path d="M12 2v3.5M12 18.5V22M2 12h3.5M18.5 12H22" /></>,
  close: <Path d="M6 6l12 12M18 6 6 18" />,
  external: <Path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />,
  plus: <Path d="M5 12h14M12 5v14" />,
  minus: <Path d="M5 12h14" />,
  check: <Path d="m5 12.5 4.5 4.5L19 7.5" />,
  sound: <Path d="M5 10v4M10 6v12M15 3.5v17M20 9v6" />,
  camera: <><Path d="M4 8.5a1 1 0 0 1 1-1h2.5L9 5h6l1.5 2.5H19a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z" /><Circle cx={12} cy={13} r={3.3} /></>,
  bird: <><Path d="M3 20.5 8.5 14V9.5a5 5 0 0 1 9.5-2l3 1.5-2.5 1.2V12a7 7 0 0 1-7 7H4.3M8.5 14c2.5 0 4.5-1 5.5-3" /><Circle cx={14.3} cy={8} r={0.6} /></>,
  signOut: <Path d="M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5M15 8l4 4-4 4M19 12H9" />,
}

export default function Icon({ name, size = 24, colour, strokeWidth = 2 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={colour} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      {shapes[name]}
    </Svg>
  )
}
