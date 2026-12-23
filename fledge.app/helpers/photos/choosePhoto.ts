import { launchImageLibraryAsync } from 'expo-image-picker'

export const choosePhoto = async (): Promise<string | null> => {
  const { assets } = await launchImageLibraryAsync({ mediaTypes: ['images'] })
  return assets?.[0].uri ?? null
}
