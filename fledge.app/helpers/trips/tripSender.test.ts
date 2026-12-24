import { ApiError } from '@/helpers/api/apiError'
import { deletePhoto, deleteTrip, markSaved, putPhoto, putTrip, tripsToSend } from '@/helpers/trips/deviceTrips'
import { newTrip, setCount } from '@/helpers/trips/tripChanges'
import { TripSenderApi, sendWaitingTrips } from '@/helpers/trips/tripSender'
import { createTripStore } from '@/helpers/trips/tripStore'
import { TripDto } from '@/interfaces/api/trips/TripDto'
import { AxiosError, AxiosResponse } from 'axios'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const first = newTrip(1)
const second = newTrip(2)

const makeStore = () => {
  const items = new Map<string, string>()
  return createTripStore({
    getItem: async (key) => items.get(key) ?? null,
    setItem: async (key, value) => {
      items.set(key, value)
    },
    removeItem: async () => {},
  }, 'wren', { onSaveFailed: vi.fn(), onDamaged: vi.fn() })
}

const events = { onSaved: vi.fn(async () => {}), onDeleted: vi.fn(async () => {}), onPhotoSaved: vi.fn(async () => {}), onPhotoDeleted: vi.fn(async () => {}) }
const file = new Blob(['photo'])
const files = { save: vi.fn(async () => {}), getUri: vi.fn(async () => null), getUpload: vi.fn(async (): Promise<Blob | null> => file), remove: vi.fn(async () => {}), keepOnly: vi.fn(async () => {}) }
const makeApi = (saveTrip: (_trip: TripDto) => Promise<TripDto> = async (trip) => trip): TripSenderApi => ({
  saveTrip: vi.fn(saveTrip),
  deleteTrip: vi.fn(async () => {}),
  savePhoto: vi.fn(async ({ id, tripId, code, addedAt }) => ({ id, tripId, code, addedAt, key: 'key' })),
  deletePhoto: vi.fn(async () => {}),
})

beforeEach(() => {
  vi.clearAllMocks()
})

describe('sending trips', () => {
  it('sends what is waiting, once', async () => {
    const store = makeStore()
    const api = makeApi()
    await store.update((device) => deleteTrip(putTrip(putTrip(device, first), second), 'old'))
    await sendWaitingTrips(store, files, api, events)
    await sendWaitingTrips(store, files, api, events)
    expect(api.saveTrip).toHaveBeenCalledTimes(2)
    expect(api.deleteTrip).toHaveBeenCalledExactlyOnceWith('old')
    expect(events.onSaved).toHaveBeenCalledWith(first)
    expect(events.onDeleted).toHaveBeenCalledWith('old')
    await expect(store.read()).resolves.toMatchObject({ trips: [], deletedIds: [] })
  })

  it('keeps everything that did not get through', async () => {
    const store = makeStore()
    await store.update((device) => putTrip(putTrip(device, first), second))
    const api = makeApi(async (trip) => {
      if (trip.id === second.id) {
        throw new Error('No signal')
      }

      return trip
    })
    await expect(sendWaitingTrips(store, files, api, events)).rejects.toThrow('No signal')
    expect(tripsToSend(await store.read())).toEqual([second])
  })

  it('tries again when the server says it is busy with it', async () => {
    const store = makeStore()
    await store.update((device) => putTrip(device, first))
    await expect(sendWaitingTrips(store, files, makeApi(async () => Promise.reject(new ApiError(409, 'Busy'))), events)).rejects.toThrow('Busy')
    expect(tripsToSend(await store.read())).toEqual([first])
  })

  it('sends the others past one the server cannot deal with, and still says so', async () => {
    const serverError = new AxiosError('Failed', undefined, undefined, undefined, { status: 500 } as AxiosResponse)

    for (const problem of [new ApiError(409, 'Busy'), serverError]) {
      const store = makeStore()
      await store.update((device) => putTrip(putTrip(device, first), second))
      const api = makeApi(async (trip) => trip.id === first.id ? Promise.reject(problem) : trip)
      await expect(sendWaitingTrips(store, files, api, events)).rejects.toBe(problem)
      expect(tripsToSend(await store.read())).toEqual([first])
    }
  })

  it('stops when there is no signal', async () => {
    const store = makeStore()
    await store.update((device) => putTrip(putTrip(device, first), second))
    const api = makeApi(async () => Promise.reject(new AxiosError('No signal', 'ERR_NETWORK')))
    await expect(sendWaitingTrips(store, files, api, events)).rejects.toThrow('No signal')
    expect(api.saveTrip).toHaveBeenCalledOnce()
  })

  it('stops when they sign out, and keeps the rest for next time', async () => {
    const store = makeStore()
    await store.update((device) => putTrip(putTrip(device, first), second))
    let isCurrent = true
    const api = makeApi(async (trip) => {
      isCurrent = false
      return trip
    })
    await sendWaitingTrips(store, files, api, events, () => isCurrent)
    expect(api.saveTrip).toHaveBeenCalledExactlyOnceWith(first)
    expect(tripsToSend(await store.read())).toEqual([second])
  })

  it('sets a refused trip aside and sends the others', async () => {
    const store = makeStore()
    await store.update((device) => putTrip(putTrip(device, first), second))
    await sendWaitingTrips(store, files, makeApi(async (trip) => trip.id === first.id ? Promise.reject(new ApiError(400, 'No such bird')) : trip), events)
    expect((await store.read()).trips).toEqual([{ trip: first, isSent: false, problem: 'No such bird' }])
  })

  it('leaves a bird ticked while it was sending to go next time', async () => {
    const store = makeStore()
    await store.update((device) => putTrip(device, first))
    const changed = setCount(first, 'coot', 1)
    await sendWaitingTrips(store, files, makeApi(async (trip) => {
      await store.update((device) => putTrip(device, changed))
      return trip
    }), events)
    expect(tripsToSend(await store.read())).toEqual([changed])
    expect(markSaved(await store.read(), changed, changed.changedAt).trips).toEqual([])
  })
})

describe('sending photos', () => {
  const trip = setCount(first, 'coot', 1)
  const photo = { id: 'p1', tripId: trip.id, code: 'coot', addedAt: '2026-12-23T11:00:00Z', problem: null }

  const makeStoreWithPhoto = async () => {
    const store = makeStore()
    await store.update((device) => putPhoto(putTrip(device, trip), photo))
    return store
  }

  it('sends one after its trip, then forgets the file', async () => {
    const store = await makeStoreWithPhoto()
    const api = makeApi()
    await sendWaitingTrips(store, files, api, events)
    expect(api.savePhoto).toHaveBeenCalledExactlyOnceWith(photo, file)
    expect(vi.mocked(api.saveTrip).mock.invocationCallOrder[0]).toBeLessThan(vi.mocked(api.savePhoto).mock.invocationCallOrder[0])
    expect(events.onPhotoSaved).toHaveBeenCalledWith(expect.objectContaining({ id: 'p1', key: 'key' }))
    expect(files.remove).toHaveBeenCalledWith('p1')
    await expect(store.read()).resolves.toMatchObject({ trips: [], photos: [] })
  })

  it('holds one back while its trip has a problem', async () => {
    const store = await makeStoreWithPhoto()
    const api = makeApi(async () => Promise.reject(new ApiError(400, 'No such bird')))
    await sendWaitingTrips(store, files, api, events)
    expect(api.savePhoto).not.toHaveBeenCalled()
    expect((await store.read()).photos).toEqual([photo])
  })

  it('drops one whose bird has gone from the trip on another device', async () => {
    const store = await makeStoreWithPhoto()
    await sendWaitingTrips(store, files, { ...makeApi(), savePhoto: async () => Promise.reject(new ApiError(404, 'Gone')) }, events)
    expect((await store.read()).photos).toEqual([])
  })

  it('says why one was refused, or if its file has gone', async () => {
    const refused = await makeStoreWithPhoto()
    await sendWaitingTrips(refused, files, { ...makeApi(), savePhoto: async () => Promise.reject(new ApiError(400, 'Not a photo')) }, events)
    expect((await refused.read()).photos).toEqual([{ ...photo, problem: 'Not a photo' }])

    const missing = await makeStoreWithPhoto()
    files.getUpload.mockResolvedValueOnce(null)
    await sendWaitingTrips(missing, files, makeApi(), events)
    expect((await missing.read()).photos[0].problem).toMatch(/isn't on this device/)
  })

  it('deletes them too', async () => {
    const store = makeStore()
    const api = makeApi()
    await store.update((device) => deletePhoto(device, 'p9'))
    await sendWaitingTrips(store, files, api, events)
    expect(api.deletePhoto).toHaveBeenCalledExactlyOnceWith('p9')
    expect(events.onPhotoDeleted).toHaveBeenCalledWith('p9')
    expect((await store.read()).deletedPhotoIds).toEqual([])
  })
})
