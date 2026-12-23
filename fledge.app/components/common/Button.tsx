import Icon, { IconName } from '@/components/common/Icon'
import { eventColours } from '@/constants/theme'
import { useTheme } from '@/context/themeContext'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeCommonStyles } from '@/styles/commonStyles'
import { ActivityIndicator, Pressable, StyleProp, Text, ViewStyle } from 'react-native'

interface ButtonProps {
  label: string
  /** For screen readers, when the label needs the rest of the row to make sense. It has to have the label in it */
  accessibleName?: string
  onPress: () => void
  /** 'primary' is the page's one main action, 'soft' everything else. The last two are for the full blue page */
  variant?: 'primary' | 'soft' | 'event' | 'eventPlain'
  size?: 'medium' | 'large'
  icon?: IconName
  disabled?: boolean
  loading?: boolean
  style?: StyleProp<ViewStyle>
}

export default function Button({ label, accessibleName, onPress, variant = 'soft', size = 'medium', icon, disabled, loading, style }: ButtonProps) {
  const styles = useThemedStyles(makeCommonStyles)
  const { theme } = useTheme()
  const looks = {
    primary: { button: styles.buttonPrimary, label: theme.colours.onPrimary },
    soft: { button: styles.buttonSoft, label: theme.colours.link },
    event: { button: styles.buttonEvent, label: eventColours.text },
    eventPlain: { button: styles.buttonEventPlain, label: eventColours.background },
  }
  const labelColour = looks[variant].label

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      role="button"
      aria-label={accessibleName}
      style={({ pressed }) => [
        styles.button,
        size === 'large' && styles.buttonLarge,
        looks[variant].button,
        pressed && styles.pressed,
        (disabled || loading) && styles.disabled,
        style,
      ]}
    >
      {loading ? <ActivityIndicator size="small" color={labelColour} aria-label={`${label}, loading`} /> : icon && <Icon name={icon} size={20} colour={labelColour} />}
      <Text style={[styles.buttonLabel, size === 'large' && styles.buttonLabelLarge, { color: labelColour }]}>{label}</Text>
    </Pressable>
  )
}
