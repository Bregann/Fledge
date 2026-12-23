import PhotoCredit from '@/components/birds/PhotoCredit'
import { birdPhotos } from '@/constants/birdPhotos'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { GetBirdDto } from '@/interfaces/api/birds/GetBirdDto'
import { makeBirdStyles } from '@/styles/birdStyles'
import { Image } from 'expo-image'
import { Text, View } from 'react-native'

interface BirdDetailsProps {
  bird: GetBirdDto
}

/** What a bird looks like and how to tell it from others. Its name goes above */
export default function BirdDetails({ bird }: BirdDetailsProps) {
  const styles = useThemedStyles(makeBirdStyles)
  const photo = birdPhotos[bird.code]

  return (
    <View style={styles.sections}>
      <View>
        <Text style={styles.scientificName}>{bird.scientificName}</Text>
        {photo && (
          <>
            <Image source={photo.source} accessibilityLabel={bird.name} contentFit="cover" style={styles.largePhoto} />
            <PhotoCredit photo={photo} />
          </>
        )}
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle} role="heading" aria-level={2}>How to know it</Text>
        <View style={[styles.card, styles.description]}>
          <Text style={styles.descriptionTip}>{bird.tip}</Text>
          <Text style={styles.descriptionText}>{bird.description}</Text>
        </View>
      </View>
    </View>
  )
}
