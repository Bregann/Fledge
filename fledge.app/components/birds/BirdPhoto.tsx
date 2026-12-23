import { birdPhotos } from '@/constants/birdPhotos'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeBirdStyles } from '@/styles/birdStyles'
import { Image } from 'expo-image'
import { Text, View } from 'react-native'

interface BirdPhotoProps {
  code: string
  name: string
  size: number
  /** 'missing' is a grey photo in a dashed ring: a bird still to find */
  look?: 'plain' | 'missing'
}

/** A bird's round photo. Its name always goes beside it, so screen readers skip this */
export default function BirdPhoto({ code, name, size, look = 'plain' }: BirdPhotoProps) {
  const styles = useThemedStyles(makeBirdStyles)
  const photo = birdPhotos[code]
  const round = { borderRadius: size / 2 }

  return (
    <View aria-hidden style={[{ width: size, height: size }, round, look === 'missing' && styles.photoMissing]}>
      <View style={[styles.photoClip, round, look === 'missing' && styles.photoGrey]}>
        {photo
          ? <Image source={photo.source} accessibilityLabel="" contentFit="cover" style={styles.photoImage} />
          : <Text style={[styles.photoInitial, { fontSize: size / 2.5 }]}>{name.charAt(0)}</Text>}
      </View>
    </View>
  )
}
