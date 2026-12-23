import OwnImage from '@/components/photos/OwnImage'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makePhotoStyles } from '@/styles/photoStyles'
import { useState } from 'react'

interface PhotoFrameProps {
  /** Undefined for the moment it takes to find it */
  uri: string | undefined
  /** What it's of, for screen readers */
  label: string
  /** The most room it can take, when there's more on the page to look at with it */
  tallest?: number
}

// Until it's loaded and says its own
const USUAL_SHAPE = 4 / 3

/** One of their photos, whole and as large as fits */
export default function PhotoFrame({ uri, label, tallest = 640 }: PhotoFrameProps) {
  const styles = useThemedStyles(makePhotoStyles)
  const [shape, setShape] = useState(USUAL_SHAPE)

  return (
    <OwnImage
      uri={uri}
      accessibilityLabel={label}
      contentFit="contain"
      onLoad={({ source }) => setShape(source.width / source.height)}
      // Narrower rather than shorter when it would be too tall, so it keeps its shape
      style={[styles.frame, { aspectRatio: shape, maxWidth: tallest * shape }]}
    />
  )
}
