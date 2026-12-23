import { PhotoFiles } from '@/interfaces/PhotoFiles'

const STORE = 'photos'

const finish = <T>(request: IDBRequest<T>): Promise<T> => new Promise((resolve, reject) => {
  request.onsuccess = () => resolve(request.result)
  request.onerror = () => reject(request.error)
})

const openDatabase = (): Promise<IDBDatabase> => {
  const request = window.indexedDB.open('fledge_photos', 1)
  request.onupgradeneeded = () => request.result.createObjectStore(STORE)
  return finish(request)
}

/** Runs one request and waits for it to be on the disk */
const run = async <T>(mode: IDBTransactionMode, work: (_store: IDBObjectStore) => IDBRequest<T>): Promise<T> => {
  const database = await openDatabase()

  try {
    const transaction = database.transaction(STORE, mode)
    const result = await finish(work(transaction.objectStore(STORE)))

    await new Promise<void>((resolve, reject) => {
      transaction.oncomplete = () => resolve()
      transaction.onabort = () => reject(transaction.error)
    })

    return result
  } finally {
    database.close()
  }
}

/** In IndexedDB: local storage only holds a few megabytes of text, which is a handful of photos */
export const createPhotoFiles = (username: string): PhotoFiles => {
  const start = `${username}/`
  const find = (id: string): Promise<Blob | undefined> => run('readonly', (store) => store.get(start + id))
  // One address each, because a browser keeps the photo in memory for every one that's made
  const addresses = new Map<string, string>()

  const remove = async (id: string): Promise<void> => {
    await run('readwrite', (store) => store.delete(start + id))
    URL.revokeObjectURL(addresses.get(id) ?? '')
    addresses.delete(id)
  }

  return {
    save: async (id, uri) => {
      const photo = await (await fetch(uri)).blob()
      await run('readwrite', (store) => store.put(photo, start + id))
    },
    getUri: async (id) => {
      const known = addresses.get(id)

      if (known !== undefined) {
        return known
      }

      const photo = await find(id)

      if (photo === undefined) {
        return null
      }

      const uri = URL.createObjectURL(photo)
      addresses.set(id, uri)
      return uri
    },
    getUpload: async (id) => await find(id) ?? null,
    remove,
    keepOnly: async (ids) => {
      const keys = await run('readonly', (store) => store.getAllKeys())
      const unused = keys.map(String).filter((key) => key.startsWith(start) && !ids.includes(key.slice(start.length)))
      await Promise.all(unused.map((key) => remove(key.slice(start.length))))
    },
  }
}
