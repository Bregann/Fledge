import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeCommonStyles } from '@/styles/commonStyles'
import { Pressable, Text, View } from 'react-native'

interface SegmentedControlProps<T extends string> {
  /** What's being chosen, for screen readers */
  label: string
  options: { value: T, label: string }[]
  value: T
  /** On the full blue page */
  isOnEvent?: boolean
  onChange: (_value: T) => void
}

/** Two to five choices side by side, one always picked */
export default function SegmentedControl<T extends string>({ label, options, value, isOnEvent = false, onChange }: SegmentedControlProps<T>) {
  const styles = useThemedStyles(makeCommonStyles)

  return (
    <View style={[styles.segmentTrack, isOnEvent && styles.segmentTrackEvent]} role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <Pressable
          key={option.value}
          onPress={() => onChange(option.value)}
          role="radio"
          aria-checked={option.value === value}
          style={({ pressed }) => [styles.segment, options.length > 4 && styles.segmentFitted, option.value === value && (isOnEvent ? styles.segmentSelectedEvent : styles.segmentSelected), pressed && styles.pressed]}
        >
          <Text style={[styles.segmentLabel, isOnEvent && (option.value === value ? styles.segmentLabelSelectedEvent : styles.segmentLabelEvent)]}>{option.label}</Text>
        </Pressable>
      ))}
    </View>
  )
}
