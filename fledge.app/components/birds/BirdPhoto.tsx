import FoundBadge from '@/components/birds/FoundBadge'
import { birdPhotos } from '@/constants/birdPhotos'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { FoundState } from '@/interfaces/FoundBird'
import { TripPhoto } from '@/interfaces/TripPhoto'
import { makeBirdStyles } from '@/styles/birdStyles'
import { Image } from 'expo-image'
import { Text, View } from 'react-native'

interface BirdPhotoProps {
  code: string
  name: string
  size: number
  /** An orange ring for a bird that's been photographed, solid blue for seen, dotted for heard, and a grey photo in a dashed one for a bird still to find */
  look?: 'plain' | 'Missing' | FoundState
  /** Their own photo of it, to show in place of the app's */
  ownPhoto?: TripPhoto | null
}

/** A bird's round photo. Its name always goes beside it, so screen readers only hear how it was found */
export default function BirdPhoto({ code, name, size, look = 'plain', ownPhoto }: BirdPhotoProps) {
  const styles = useThemedStyles(makeBirdStyles)
  const photo = birdPhotos[code]
  const round = { borderRadius: size / 2 }
  const ring = { plain: undefined, Missing: styles.photoMissing, Heard: styles.photoHeard, Seen: styles.photoSeen, Photographed: styles.photoPhotographed }[look]

  // The app's own shows until theirs has loaded, or if there's no signal to load it
  const source = ownPhoto?.source ? { uri: ownPhoto.source.small } : photo?.source

  return (
    <View style={[{ width: size, height: size }, round, ring]}>
      <View aria-hidden style={[styles.photoClip, round, look === 'Missing' && styles.photoGrey]}>
        {source
          ? <Image source={source} placeholder={photo?.source} accessibilityLabel="" contentFit="cover" placeholderContentFit="cover" style={styles.photoImage} />
          : <Text style={[styles.photoInitial, { fontSize: size / 2.5 }]}>{name.charAt(0)}</Text>}
      </View>
      {look !== 'plain' && look !== 'Missing' && <FoundBadge state={look} />}
    </View>
  )
}
