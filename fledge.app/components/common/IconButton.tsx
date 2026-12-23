import Icon, { IconName } from '@/components/common/Icon'
import { useTheme } from '@/context/themeContext'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeCommonStyles } from '@/styles/commonStyles'
import { Pressable, StyleProp, ViewStyle } from 'react-native'

interface IconButtonProps {
  icon: IconName
  label: string
  onPress: () => void
  style?: StyleProp<ViewStyle>
}

/** A round button for the top of a page: an icon on a white disc */
export default function IconButton({ icon, label, onPress, style }: IconButtonProps) {
  const styles = useThemedStyles(makeCommonStyles)
  const { theme } = useTheme()

  return (
    <Pressable onPress={onPress} role="button" aria-label={label} style={({ pressed }) => [styles.iconButton, pressed && styles.pressed, style]}>
      <Icon name={icon} size={22} colour={theme.colours.text} />
    </Pressable>
  )
}
