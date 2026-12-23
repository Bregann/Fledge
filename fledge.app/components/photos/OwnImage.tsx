import { useOnComeback } from '@/hooks/ui/useOnComeback'
import { Image, ImageProps } from 'expo-image'
import { useState } from 'react'

interface OwnImageProps extends Omit<ImageProps, 'source' | 'onError'> {
  /** Undefined for the moment it takes to find it */
  uri: string | undefined
}

/** One of their photos, which may be on the server. If there's no signal to fetch it, it's tried again when there might be */
export default function OwnImage({ uri, ...props }: OwnImageProps) {
  const [attempt, setAttempt] = useState(0)
  const [hasFailed, setHasFailed] = useState(false)

  useOnComeback(() => {
    if (hasFailed) {
      setHasFailed(false)
      setAttempt(attempt + 1)
    }
  })

  return <Image key={attempt} source={uri === undefined ? null : { uri }} onError={() => setHasFailed(true)} {...props} />
}
