import Icon, { IconName } from '@/components/common/Icon'
import { useTheme } from '@/context/themeContext'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { FoundState } from '@/interfaces/FoundBird'
import { makeBirdStyles } from '@/styles/birdStyles'
import { View } from 'react-native'

interface FoundBadgeProps {
  state: FoundState
  /** Beside some text rather than on a photo */
  isInline?: boolean
}

/** On the corner of a found bird's photo, so the ring's style isn't the only sign of how it was found */
export default function FoundBadge({ state, isInline = false }: FoundBadgeProps) {
  const styles = useThemedStyles(makeBirdStyles)
  const { theme } = useTheme()
  const { icon, colour, look } = {
    Photographed: { icon: 'camera' as IconName, colour: theme.colours.onPhotographed, look: styles.badgePhotographed },
    Seen: { icon: 'check' as IconName, colour: theme.colours.onPrimary, look: styles.badgeSeen },
    Heard: { icon: 'sound' as IconName, colour: theme.colours.link, look: styles.badgeHeard },
  }[state]

  return (
    <View role="img" aria-label={state} style={[styles.badge, !isInline && styles.badgeOnPhoto, look]}>
      <Icon name={icon} size={14} strokeWidth={state === 'Photographed' ? 2.4 : 3} colour={colour} />
    </View>
  )
}
