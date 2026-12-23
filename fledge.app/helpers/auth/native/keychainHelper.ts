import { KeychainHelper } from '@/interfaces/KeychainHelper'
import * as SecureStore from 'expo-secure-store'

const read = async (key: string): Promise<string | null> => {
  try {
    const value = await SecureStore.getItemAsync(key)
    return value && value.trim() !== '' ? value : null
  } catch (error) {
    console.log('error', error)
    return null
  }
}

export const keychainHelper: KeychainHelper = {
  getAccessToken: () => read('accessToken'),
  getRefreshToken: () => read('refreshToken'),
  setTokens: async (accessToken, refreshToken) => {
    try {
      await SecureStore.setItemAsync('accessToken', accessToken)
      await SecureStore.setItemAsync('refreshToken', refreshToken)
    } catch (error) {
      console.log('error', error)
    }
  },
  deleteTokens: async () => {
    try {
      await SecureStore.deleteItemAsync('accessToken')
      await SecureStore.deleteItemAsync('refreshToken')
    } catch (error) {
      console.log('error', error)
    }
  },
}
