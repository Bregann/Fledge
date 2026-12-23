import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeCommonStyles } from '@/styles/commonStyles'
import { Pressable, Text, View } from 'react-native'

interface SegmentedControlProps<T extends string> {
  /** What's being chosen, for screen readers */
  label: string
  options: { value: T, label: string }[]
  value: T
  onChange: (_value: T) => void
}

/** Two to four choices side by side, one always picked */
export default function SegmentedControl<T extends string>({ label, options, value, onChange }: SegmentedControlProps<T>) {
  const styles = useThemedStyles(makeCommonStyles)

  return (
    <View style={styles.segmentTrack} role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <Pressable
          key={option.value}
          onPress={() => onChange(option.value)}
          role="radio"
          aria-checked={option.value === value}
          style={({ pressed }) => [styles.segment, option.value === value && styles.segmentSelected, pressed && styles.pressed]}
        >
          <Text style={styles.segmentLabel}>{option.label}</Text>
        </Pressable>
      ))}
    </View>
  )
}
