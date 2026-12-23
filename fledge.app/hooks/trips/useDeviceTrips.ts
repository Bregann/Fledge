import { dataStorage } from '@/helpers/storage'
import { TripStore, createTripStore } from '@/helpers/trips/tripStore'
import { notificationHelper } from '@/helpers/ui/notificationHelper'
import { DeviceTrips } from '@/interfaces/DeviceTrips'
import { useEffect, useMemo, useState } from 'react'
import { AppState } from 'react-native'

const sayNotSaved = () => notificationHelper.error("This device won't save your trip. Keep Fledge open until it's been sent")

/** The trips kept on this device for the signed-in user. Null until they've been read */
export function useDeviceTrips(username: string | null) {
  const [loaded, setLoaded] = useState<{ username: string, device: DeviceTrips } | null>(null)

  const store = useMemo<TripStore | null>(() => {
    if (username === null) {
      return null
    }

    const saved = createTripStore(dataStorage, username, sayNotSaved)
    const show = (device: DeviceTrips) => {
      setLoaded({ username, device })
      return device
    }

    return {
      read: () => saved.read().then(show),
      update: (change) => saved.update(change).then(show),
    }
  }, [username])

  useEffect(() => {
    void store?.read()
    // Another browser tab may have changed them
    const subscription = AppState.addEventListener('change', (state) => state === 'active' && void store?.read())
    return () => subscription.remove()
  }, [store])

  return { store, device: loaded !== null && loaded.username === username ? loaded.device : null }
}
