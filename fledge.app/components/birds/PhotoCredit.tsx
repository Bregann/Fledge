import { BirdPhotoDetails } from '@/interfaces/BirdPhoto'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeBirdStyles } from '@/styles/birdStyles'
import { Linking, Pressable, Text } from 'react-native'

interface PhotoCreditProps {
  photo: BirdPhotoDetails
}

/** Who took a photo. Most of their licences need this beside it */
export default function PhotoCredit({ photo }: PhotoCreditProps) {
  const styles = useThemedStyles(makeBirdStyles)

  return (
    <Pressable role="link" onPress={() => Linking.openURL(photo.url)} style={({ pressed }) => [styles.credit, pressed && styles.pressed]}>
      <Text style={styles.creditText}>{`Photo: ${photo.by}, ${photo.licence}`}</Text>
    </Pressable>
  )
}
