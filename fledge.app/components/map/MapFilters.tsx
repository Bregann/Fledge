import { NEARBY_MILES, ReserveFilter } from '@/helpers/ui/reserveListHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeMapStyles } from '@/styles/mapStyles'
import { Pressable, ScrollView, Text } from 'react-native'

interface MapFiltersProps {
  filter: ReserveFilter
  onChange: (_filter: ReserveFilter) => void
}

const visits: { value: ReserveFilter['visits'], label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'started', label: 'Started' },
  { value: 'notVisited', label: 'Not visited' },
]

/** Which reserves are on the map. It scrolls sideways if a phone is too narrow for it */
export default function MapFilters({ filter, onChange }: MapFiltersProps) {
  const styles = useThemedStyles(makeMapStyles)

  const options = [
    ...visits.map(({ value, label }) => ({ label, isOn: filter.visits === value, next: { ...filter, visits: value } })),
    { label: `Within ${NEARBY_MILES} miles`, isOn: filter.isNearby, next: { ...filter, isNearby: !filter.isNearby } },
  ]

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} role="group" aria-label="Reserves to show" keyboardShouldPersistTaps="handled" style={styles.filters} contentContainerStyle={styles.filterList}>
      {options.map(({ label, isOn, next }) => (
        <Pressable
          key={label}
          onPress={() => onChange(next)}
          role="button"
          aria-pressed={isOn}
          style={({ pressed }) => [styles.filter, isOn && styles.filterOn, pressed && styles.pressed]}
        >
          <Text style={[styles.filterLabel, isOn && styles.filterLabelOn]}>{label}</Text>
        </Pressable>
      ))}
    </ScrollView>
  )
}
