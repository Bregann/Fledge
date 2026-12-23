import OwnImage from '@/components/photos/OwnImage'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makePhotoStyles } from '@/styles/photoStyles'
import { useState } from 'react'

interface PhotoFrameProps {
  /** Undefined for the moment it takes to find it */
  uri: string | undefined
  /** What it's of, for screen readers */
  label: string
}

// Until it's loaded and says its own
const USUAL_SHAPE = 4 / 3
const TALLEST = 640

/** One of their photos, whole and as large as fits */
export default function PhotoFrame({ uri, label }: PhotoFrameProps) {
  const styles = useThemedStyles(makePhotoStyles)
  const [shape, setShape] = useState(USUAL_SHAPE)

  return (
    <OwnImage
      uri={uri}
      accessibilityLabel={label}
      contentFit="contain"
      onLoad={({ source }) => setShape(source.width / source.height)}
      // Narrower rather than shorter when it would be too tall, so it keeps its shape
      style={[styles.frame, { aspectRatio: shape, maxWidth: TALLEST * shape }]}
    />
  )
}
