import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeCollectionStyles } from '@/styles/collectionStyles'
import { Pressable, Text, View } from 'react-native'

interface YearPickerProps {
  /** The latest first */
  years: number[]
  /** Null for all of them */
  year: number | null
  onChange: (_year: number | null) => void
}

export default function YearPicker({ years, year, onChange }: YearPickerProps) {
  const styles = useThemedStyles(makeCollectionStyles)

  return (
    <View style={styles.years} role="radiogroup" aria-label="Stats for">
      {[null, ...years].map((option) => {
        const isPicked = option === year

        return (
          <Pressable
            key={option}
            onPress={() => onChange(option)}
            role="radio"
            aria-checked={isPicked}
            style={({ pressed }) => [styles.year, isPicked && styles.yearPicked, pressed && styles.pressed]}
          >
            <Text style={[styles.yearLabel, isPicked && styles.yearLabelPicked]}>{option ?? 'All time'}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}
