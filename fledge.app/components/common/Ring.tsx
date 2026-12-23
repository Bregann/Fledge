import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeCommonStyles } from '@/styles/commonStyles'
import { ReactNode } from 'react'
import { View } from 'react-native'
import Svg, { Circle, G } from 'react-native-svg'

interface RingProps {
  size: number
  thickness: number
  /** What a full ring stands for */
  total: number
  track: string
  /** One after another, clockwise from the top */
  arcs: { colour: string, count: number }[]
  /** In the middle */
  children?: ReactNode
}

/** A ring that fills up. The numbers go beside or inside it, so screen readers skip it */
export default function Ring({ size, thickness, total, track, arcs, children }: RingProps) {
  const styles = useThemedStyles(makeCommonStyles)
  const middle = size / 2
  const radius = middle - thickness / 2
  const length = 2 * Math.PI * radius
  const share = (count: number) => total === 0 ? 0 : length * count / total
  const startOf = (index: number) => share(arcs.slice(0, index).reduce((sum, arc) => sum + arc.count, 0))

  return (
    <View style={[styles.progressRing, { width: size, height: size }]}>
      <View aria-hidden style={styles.progressRingDrawing}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none">
          <Circle cx={middle} cy={middle} r={radius} strokeWidth={thickness} stroke={track} />
          <G transform={`rotate(-90 ${middle} ${middle})`}>
            {arcs.map((arc, index) => share(arc.count) > 0 && (
              <Circle
                key={index}
                cx={middle}
                cy={middle}
                r={radius}
                strokeWidth={thickness}
                stroke={arc.colour}
                strokeDasharray={[share(arc.count), length]}
                strokeDashoffset={-startOf(index)}
              />
            ))}
          </G>
        </Svg>
      </View>
      {children}
    </View>
  )
}
