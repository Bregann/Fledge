import FoundBadge from '@/components/birds/FoundBadge'
import { birdPhotos } from '@/constants/birdPhotos'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { SightingMethod } from '@/interfaces/api/trips/TripSightingDto'
import { makeBirdStyles } from '@/styles/birdStyles'
import { Image } from 'expo-image'
import { Text, View } from 'react-native'

interface BirdPhotoProps {
  code: string
  name: string
  size: number
  /** A solid ring for a bird that's been seen, dotted for heard, and a grey photo in a dashed one for a bird still to find */
  look?: 'plain' | 'Missing' | SightingMethod
}

/** A bird's round photo. Its name always goes beside it, so screen readers only hear how it was found */
export default function BirdPhoto({ code, name, size, look = 'plain' }: BirdPhotoProps) {
  const styles = useThemedStyles(makeBirdStyles)
  const photo = birdPhotos[code]
  const round = { borderRadius: size / 2 }
  const ring = { plain: undefined, Missing: styles.photoMissing, Heard: styles.photoHeard, Seen: styles.photoSeen }[look]

  return (
    <View style={[{ width: size, height: size }, round, ring]}>
      <View aria-hidden style={[styles.photoClip, round, look === 'Missing' && styles.photoGrey]}>
        {photo
          ? <Image source={photo.source} accessibilityLabel="" contentFit="cover" style={styles.photoImage} />
          : <Text style={[styles.photoInitial, { fontSize: size / 2.5 }]}>{name.charAt(0)}</Text>}
      </View>
      {(look === 'Seen' || look === 'Heard') && <FoundBadge method={look} />}
    </View>
  )
}
