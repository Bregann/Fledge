import { badgeColours, badgeMarkColour } from '@/constants/theme'
import { BadgeLevel } from '@/interfaces/BadgeLevel'
import { View } from 'react-native'
import Svg, { Circle, G, Path } from 'react-native-svg'

interface BadgeMarkProps {
  level: BadgeLevel
  size: number
}

// One feather for bronze, two for silver and three for gold, so they can be told apart without the colour
const feathers: Record<BadgeLevel, number[]> = { Bronze: [0], Silver: [-22, 22], Gold: [-38, 0, 38] }

/** A reserve badge. Its name always goes beside it, so screen readers skip it */
export default function BadgeMark({ level, size }: BadgeMarkProps) {
  return (
    <View aria-hidden>
      <Svg width={size} height={size} viewBox="0 0 48 48">
        <Circle cx={24} cy={24} r={24} fill={badgeColours[level]} />
        <Circle cx={24} cy={24} r={20.5} fill="none" stroke={badgeMarkColour} strokeOpacity={0.55} strokeWidth={1.5} />
        {feathers[level].map((angle) => (
          <G key={angle} transform={`rotate(${angle} 24 37)`}>
            <Path d="M24 10c4.5 4.5 5.4 12 0 19-5.4-7-4.5-14.5 0-19z" fill={badgeMarkColour} />
            <Path d="M24 15v22" stroke={badgeColours[level]} strokeWidth={1.2} />
            <Path d="M24 29v8" stroke={badgeMarkColour} strokeWidth={1.8} strokeLinecap="round" />
          </G>
        ))}
      </Svg>
    </View>
  )
}
