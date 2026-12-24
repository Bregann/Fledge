import SegmentedControl from '@/components/common/SegmentedControl'
import { AreaChoice, CircleSize } from '@/helpers/ui/newReserveHelper'
import { formatHectares } from '@/helpers/ui/reserveHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { ReserveAreaDto } from '@/interfaces/api/reserves/ReserveAreaDto'
import { makeReserveStyles } from '@/styles/reserveStyles'
import { Pressable, Text, View } from 'react-native'

interface AreaPickerProps {
  areas: ReserveAreaDto[]
  value: AreaChoice
  onChange: (_choice: AreaChoice) => void
}

const circleSizes: { value: CircleSize, label: string }[] = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
]

/** The areas on the map that could be the reserve, or a circle when none of them is */
export default function AreaPicker({ areas, value, onChange }: AreaPickerProps) {
  const styles = useThemedStyles(makeReserveStyles)
  const isCircle = 'circle' in value

  return (
    <>
      <View style={styles.areas} role="radiogroup" aria-label="The reserve's area">
        {areas.map((area) => {
          const isSelected = 'osm' in value && value.osm === area.osm

          return (
            <Pressable
              key={area.osm}
              onPress={() => onChange({ osm: area.osm })}
              disabled={area.isAdded}
              role="radio"
              aria-checked={isSelected}
              aria-disabled={area.isAdded}
              style={[styles.area, isSelected && styles.areaSelected, area.isAdded && styles.areaAdded]}
            >
              <Text style={styles.listItemName}>{area.name}</Text>
              <Text style={styles.listItemCounty}>{area.isAdded ? 'Already in Fledge' : `${area.kind}, ${formatHectares(area.areaHectares).toLowerCase()}`}</Text>
            </Pressable>
          )
        })}
        <Pressable
          onPress={() => !isCircle && onChange({ circle: 'medium' })}
          role="radio"
          aria-checked={isCircle}
          style={[styles.area, isCircle && styles.areaSelected]}
        >
          <Text style={styles.listItemName}>A circle</Text>
          <Text style={styles.listItemCounty}>{areas.length === 0 ? 'Roughly the right place is fine' : 'If none of these is it'}</Text>
        </Pressable>
      </View>
      {isCircle && <SegmentedControl label="Size of the circle" options={circleSizes} value={value.circle} onChange={(circle) => onChange({ circle })} />}
    </>
  )
}
