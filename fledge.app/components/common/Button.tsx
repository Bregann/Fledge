import Icon, { IconName } from '@/components/common/Icon'
import { useTheme } from '@/context/themeContext'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeCommonStyles } from '@/styles/commonStyles'
import { ActivityIndicator, Pressable, StyleProp, Text, ViewStyle } from 'react-native'

interface ButtonProps {
  label: string
  onPress: () => void
  /** 'primary' is the page's one main action, 'soft' everything else */
  variant?: 'primary' | 'soft'
  size?: 'medium' | 'large'
  icon?: IconName
  disabled?: boolean
  loading?: boolean
  style?: StyleProp<ViewStyle>
}

export default function Button({ label, onPress, variant = 'soft', size = 'medium', icon, disabled, loading, style }: ButtonProps) {
  const styles = useThemedStyles(makeCommonStyles)
  const { theme } = useTheme()
  const isPrimary = variant === 'primary'
  const labelColour = isPrimary ? theme.colours.onPrimary : theme.colours.link

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      role="button"
      style={({ pressed }) => [
        styles.button,
        size === 'large' && styles.buttonLarge,
        isPrimary ? styles.buttonPrimary : styles.buttonSoft,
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
