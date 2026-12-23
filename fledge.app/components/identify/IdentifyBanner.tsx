import Icon from '@/components/common/Icon'
import { useTheme } from '@/context/themeContext'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeIdentifyStyles } from '@/styles/identifyStyles'
import { Pressable, Text, View } from 'react-native'

interface IdentifyBannerProps {
  onPress: () => void
}

/** The way in to working out a bird, at the top of a trip */
export default function IdentifyBanner({ onPress }: IdentifyBannerProps) {
  const styles = useThemedStyles(makeIdentifyStyles)
  const { theme } = useTheme()

  return (
    <Pressable onPress={onPress} role="button" style={({ pressed }) => [styles.banner, pressed && styles.pressed]}>
      <Icon name="trip" size={34} colour={theme.colours.onPhotographed} />
      <View style={styles.bannerText}>
        <Text style={styles.bannerTitle}>What&apos;s that bird?</Text>
        <Text style={styles.bannerHint}>Work it out by sight, photo or sound</Text>
      </View>
    </Pressable>
  )
}
