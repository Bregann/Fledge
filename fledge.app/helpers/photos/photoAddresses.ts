import { apiBaseUrl } from '@/helpers/api'
import { PhotoSource } from '@/interfaces/TripPhoto'

const address = (key: string, size: string) => `${apiBaseUrl}/api/Photos/GetPhoto/${key}?size=${size}`

/** Where a photo is on the server. The key is the only thing needed to see it, so don't put one of these in a link to share */
export const photoAddresses = (key: string): PhotoSource => ({ small: address(key, 'Small'), large: address(key, 'Large') })
