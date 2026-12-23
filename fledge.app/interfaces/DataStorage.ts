/**
 * Bigger things kept on the device: trips that haven't been sent and copies of what the server said. Unlike
 * PreferenceStorage it fails out loud, because losing a trip matters
 */
export interface DataStorage {
  getItem: (_key: string) => Promise<string | null>
  setItem: (_key: string, _value: string) => Promise<void>
  removeItem: (_key: string) => Promise<void>
}
