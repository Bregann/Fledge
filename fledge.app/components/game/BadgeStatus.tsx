import BadgeMark from '@/components/game/BadgeMark'
import { describeBadge, findBadge } from '@/helpers/game/badgeHelper'
import { CollectionProgress } from '@/helpers/trips/collectionHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeGameStyles } from '@/styles/gameStyles'
import { Text, View } from 'react-native'

interface BadgeStatusProps {
  progress: CollectionProgress
}

/** The badge they've earned at a reserve, and what the next one takes */
export default function BadgeStatus({ progress }: BadgeStatusProps) {
  const styles = useThemedStyles(makeGameStyles)
  const badge = findBadge(progress)

  return (
    <View style={styles.badge}>
      {badge !== null && <BadgeMark level={badge} size={36} />}
      <Text style={styles.badgeText}>{describeBadge(progress)}</Text>
    </View>
  )
}
