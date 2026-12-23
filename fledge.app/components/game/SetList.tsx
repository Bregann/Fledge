import SetItem from '@/components/game/SetItem'
import { SetProgress } from '@/helpers/game/seasonalSetHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { SeasonalSetDto } from '@/interfaces/api/birds/SeasonalSetDto'
import { makeGameStyles } from '@/styles/gameStyles'
import { Text, View } from 'react-native'

interface SetListProps {
  title: string
  hint?: string
  /** Nothing shows if there are none */
  sets: SetProgress[]
  onSelect: (_set: SeasonalSetDto) => void
}

export default function SetList({ title, hint, sets, onSelect }: SetListProps) {
  const styles = useThemedStyles(makeGameStyles)

  if (sets.length === 0) {
    return null
  }

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} role="heading" aria-level={2}>{title}</Text>
      {hint !== undefined && <Text style={styles.hint}>{hint}</Text>}
      <View style={styles.card}>
        {sets.map((progress) => <SetItem key={progress.set.code} progress={progress} onPress={() => onSelect(progress.set)} />)}
      </View>
    </View>
  )
}
