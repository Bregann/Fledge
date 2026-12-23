import { getCurrentPosition } from '@/helpers/geo/locationHelper'
import { notificationHelper } from '@/helpers/ui/notificationHelper'
import { LngLat } from '@/interfaces/Map'
import { useState } from 'react'

/** Where they are, only once they ask. `locate` resolves to it, or null after saying what went wrong */
export function usePosition() {
  const [position, setPosition] = useState<LngLat | null>(null)
  const [locating, setLocating] = useState(false)

  const locate = async (): Promise<LngLat | null> => {
    setLocating(true)
    const result = await getCurrentPosition()
    setLocating(false)

    if ('error' in result) {
      notificationHelper.error(result.error)
      return null
    }

    setPosition(result.position)
    return result.position
  }

  return { position, locating, locate }
}
