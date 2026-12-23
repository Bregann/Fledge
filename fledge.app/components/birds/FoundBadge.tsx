import Icon from '@/components/common/Icon'
import { useTheme } from '@/context/themeContext'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { SightingMethod } from '@/interfaces/api/trips/TripSightingDto'
import { makeBirdStyles } from '@/styles/birdStyles'
import { View } from 'react-native'

interface FoundBadgeProps {
  method: SightingMethod
  /** Beside some text rather than on a photo */
  isInline?: boolean
}

/** On the corner of a found bird's photo, so the ring's style isn't the only sign of how it was found */
export default function FoundBadge({ method, isInline = false }: FoundBadgeProps) {
  const styles = useThemedStyles(makeBirdStyles)
  const { theme } = useTheme()
  const isSeen = method === 'Seen'

  return (
    <View role="img" aria-label={method} style={[styles.badge, !isInline && styles.badgeOnPhoto, isSeen ? styles.badgeSeen : styles.badgeHeard]}>
      <Icon name={isSeen ? 'check' : 'sound'} size={14} strokeWidth={3} colour={isSeen ? theme.colours.onPrimary : theme.colours.link} />
    </View>
  )
}
