import { QueryKeys } from '@/helpers/api/QueryKeys'
import { dataStorage } from '@/helpers/storage'
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister'
import { Query, QueryClient, defaultShouldDehydrateQuery } from '@tanstack/react-query'
import { PersistQueryClientOptions } from '@tanstack/react-query-persist-client'

const DAY = 24 * 60 * 60 * 1000

/** What a trip needs with no signal. The rest is only worth having fresh */
const KEPT_QUERIES: unknown[] = [QueryKeys.Reserves, QueryKeys.Reserve, QueryKeys.ReserveBirds, QueryKeys.Birds, QueryKeys.SoundModel, QueryKeys.Trips]

export const shouldKeepQuery = (query: Query): boolean => defaultShouldDehydrateQuery(query) && KEPT_QUERIES.includes(query.queryKey[0])

/** Keeps a copy of the server's answers on the device, so the app opens and works out on a reserve */
export const queryPersistence: Omit<PersistQueryClientOptions, 'queryClient'> = {
  persister: createAsyncStoragePersister({ storage: dataStorage, key: 'fledge_answers' }),
  maxAge: 90 * DAY,
  // Change this when an answer's shape changes, so an updated app doesn't read an old one
  buster: '6',
  dehydrateOptions: { shouldDehydrateQuery: shouldKeepQuery },
}

/** For signing out: the next person to use this device mustn't see the last one's trips */
export const forgetAnswers = async (queryClient: QueryClient): Promise<void> => {
  queryClient.clear()
  await queryPersistence.persister.removeClient()
}
