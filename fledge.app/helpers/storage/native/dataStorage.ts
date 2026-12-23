import { DataStorage } from '@/interfaces/DataStorage'
import Storage from 'expo-sqlite/kv-store'

export const dataStorage: DataStorage = {
  getItem: (key) => Storage.getItemAsync(key),
  setItem: (key, value) => Storage.setItemAsync(key, value),
  removeItem: async (key) => {
    await Storage.removeItemAsync(key)
  },
}
