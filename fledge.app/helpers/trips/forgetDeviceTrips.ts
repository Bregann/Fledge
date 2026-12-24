import { createPhotoFiles } from '@/helpers/photos'
import { dataStorage } from '@/helpers/storage'
import { damagedTripsKey, tripStoreKey } from '@/helpers/trips/tripStore'

/** Clears one account's trips and photos off this device, once the account itself has gone */
export const forgetDeviceTrips = async (username: string): Promise<void> => {
  await dataStorage.removeItem(tripStoreKey(username))
  await dataStorage.removeItem(damagedTripsKey(username))
  await createPhotoFiles(username).keepOnly([])
}
