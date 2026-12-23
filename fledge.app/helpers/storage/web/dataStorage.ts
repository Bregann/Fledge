import { DataStorage } from '@/interfaces/DataStorage'

// Async, so a browser that refuses storage rejects rather than throws
export const dataStorage: DataStorage = {
  getItem: async (key) => window.localStorage.getItem(key),
  setItem: async (key, value) => window.localStorage.setItem(key, value),
  removeItem: async (key) => window.localStorage.removeItem(key),
}
