import { createPhotoFiles } from '@/helpers/photos'
import { TripStore } from '@/helpers/trips/tripStore'
import { DeviceTrips } from '@/interfaces/DeviceTrips'
import { PhotoFiles } from '@/interfaces/PhotoFiles'
import { useEffect, useMemo, useState } from 'react'

const NO_URIS: ReadonlyMap<string, string> = new Map()

/** The files of the photos waiting on this device, and where to show each one from */
export function useDevicePhotos(username: string | null, store: TripStore | null, device: DeviceTrips | null) {
  const files = useMemo<PhotoFiles | null>(() => username === null ? null : createPhotoFiles(username), [username])
  const [uris, setUris] = useState(NO_URIS)
  const photos = device?.photos
  const isLoaded = device !== null

  // Only when the app opens, so it can't catch one that's being added
  useEffect(() => {
    const tidy = async () => {
      const ids = await store?.readPhotoIds() ?? null

      if (ids !== null) {
        await files?.keepOnly(ids)
      }
    }

    if (isLoaded) {
      tidy().catch(() => {})
    }
  }, [files, store, isLoaded])

  useEffect(() => {
    let isCurrent = true

    const find = async () => {
      const found = await Promise.all((photos ?? []).map(async ({ id }) => [id, await files?.getUri(id) ?? null] as const))

      if (isCurrent) {
        setUris(new Map(found.filter((entry): entry is [string, string] => entry[1] !== null)))
      }
    }

    find().catch(() => {})

    return () => {
      isCurrent = false
    }
  }, [files, photos])

  return { files, uris }
}
