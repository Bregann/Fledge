import HeardItem from '@/components/sounds/HeardItem'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { ListedSound } from '@/interfaces/ListedSound'
import { makeSoundStyles } from '@/styles/soundStyles'
import { Text, View } from 'react-native'

interface HeardListProps {
  /** In the order they were first heard */
  birds: ListedSound[]
  /** Whether there's a trip to put them on */
  hasTrip: boolean
  onSelect: (_code: string) => void
  onToggle: (_code: string) => void
}

export default function HeardList({ birds, hasTrip, onSelect, onToggle }: HeardListProps) {
  const styles = useThemedStyles(makeSoundStyles)

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} role="heading" aria-level={2}>Heard so far</Text>
      {birds.length === 0
        ? <Text style={styles.hint}>Nothing yet. Stand still, hold your phone out, and give it a minute. A bird shows up once it&apos;s been heard twice.</Text>
        : (
          <View style={styles.card} aria-live="polite">
            {birds.map((bird) => <HeardItem key={bird.code} bird={bird} onPress={() => onSelect(bird.code)} onToggle={() => onToggle(bird.code)} />)}
          </View>
        )}
      <Text style={styles.hint}>
        {hasTrip && 'Birds you add here count as heard. '}Fledge can get it wrong, so check each one by ear. The sound stays on this device and isn&apos;t kept.
      </Text>
    </View>
  )
}
