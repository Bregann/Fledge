import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeCommonStyles } from '@/styles/commonStyles'
import { Image, ImageSource } from 'expo-image'
import { StyleProp, View, ViewStyle } from 'react-native'

interface PhotoRingProps {
  source: ImageSource | number
  /** What's in the photo, for screen readers */
  label: string
  size: number
  style?: StyleProp<ViewStyle>
}

/** A round bird photo inside a solid ring, after the rings put on birds' legs: the ring means "seen" */
export default function PhotoRing({ source, label, size, style }: PhotoRingProps) {
  const styles = useThemedStyles(makeCommonStyles)
  const width = Math.max(3, Math.round(size / 30))

  return (
    <View style={[styles.photoRing, { width: size, height: size, borderRadius: size / 2, borderWidth: width, padding: width }, style]}>
      {/* Not `alt`: on the web expo-image only gives that to the placeholder */}
      <Image source={source} accessibilityLabel={label} contentFit="cover" style={[styles.photoRingImage, { borderRadius: size / 2 }]} />
    </View>
  )
}
