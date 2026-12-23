import { choosePhoto } from '@/helpers/photos/choosePhoto'
import { notificationHelper } from '@/helpers/ui/notificationHelper'
import { PhotoPicker } from '@/interfaces/PhotoPicker'
import { launchCameraAsync, requestCameraPermissionsAsync } from 'expo-image-picker'

export const photoPicker: PhotoPicker = {
  canTake: true,
  take: async () => {
    const { granted } = await requestCameraPermissionsAsync()

    if (!granted) {
      notificationHelper.error("Fledge can't open the camera until you allow it in your phone's settings")
      return null
    }

    const { assets } = await launchCameraAsync({ mediaTypes: ['images'] })
    return assets?.[0].uri ?? null
  },
  choose: choosePhoto,
}
