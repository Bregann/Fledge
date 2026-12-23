import { useTheme } from '@/context/themeContext'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeCommonStyles } from '@/styles/commonStyles'
import { ReactNode } from 'react'
import { View } from 'react-native'
import Svg, { Circle, G } from 'react-native-svg'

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

/** How much of a collection is found: photographed first, then seen, then heard. The numbers go beside or inside it, so screen readers skip it */
export default function ProgressRing({ size, thickness, photographed, seen, heard, total, isOnPrimary = false, children }: ProgressRingProps) {
  const styles = useThemedStyles(makeCommonStyles)
  const { theme: { colours } } = useTheme()
  const middle = size / 2
  const radius = middle - thickness / 2
  const length = 2 * Math.PI * radius
  const share = (count: number) => total === 0 ? 0 : length * count / total

  const arcs = [
    { key: 'photographed', length: share(photographed), start: 0, colour: isOnPrimary ? colours.onPrimary : colours.photographed },
    { key: 'seen', length: share(seen), start: share(photographed), colour: isOnPrimary ? colours.onPrimary : colours.seen },
    { key: 'heard', length: share(heard), start: share(photographed + seen), colour: isOnPrimary ? colours.onPrimary : colours.heard },
  ].filter((arc) => arc.length > 0)

  return (
    <View style={[styles.progressRing, { width: size, height: size }]}>
      <View aria-hidden style={styles.progressRingDrawing}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none">
          <Circle cx={middle} cy={middle} r={radius} strokeWidth={thickness} stroke={isOnPrimary ? colours.ringTrackSelected : colours.ringTrack} />
          <G transform={`rotate(-90 ${middle} ${middle})`}>
            {arcs.map((arc) => (
              <Circle
                key={arc.key}
                cx={middle}
                cy={middle}
                r={radius}
                strokeWidth={thickness}
                stroke={arc.colour}
                strokeDasharray={[arc.length, length]}
                strokeDashoffset={-arc.start}
              />
            ))}
          </G>
        </Svg>
      </View>
      {children}
    </View>
  )
}
