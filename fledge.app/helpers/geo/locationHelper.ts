import { LngLat } from '@/interfaces/Map'
import * as Location from 'expo-location'

export type PositionResult = { position: LngLat } | { error: string }

/** Where the device is, asking for permission the first time. Only used on the device: it's never sent to the server */
export const getCurrentPosition = async (): Promise<PositionResult> => {
  try {
    const permission = await Location.requestForegroundPermissionsAsync()

    if (!permission.granted) {
      return { error: 'Fledge needs permission to use your location. You can allow it in your settings' }
    }

    const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced })
    return { position: [coords.longitude, coords.latitude] }
  } catch {
    return { error: "Couldn't find where you are. Check that location is turned on" }
  }
}
