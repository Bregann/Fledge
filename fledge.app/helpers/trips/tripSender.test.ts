import { ApiError } from '@/helpers/api/apiError'
import { deleteTrip, markSaved, putTrip, tripsToSend } from '@/helpers/trips/deviceTrips'
import { newTrip, setCount } from '@/helpers/trips/tripChanges'
import { TripSenderApi, sendWaitingTrips } from '@/helpers/trips/tripSender'
import { createTripStore } from '@/helpers/trips/tripStore'
import { TripDto } from '@/interfaces/api/trips/TripDto'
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
  }, 'wren', vi.fn())
}

const events = { onSaved: vi.fn(async () => {}), onDeleted: vi.fn(async () => {}) }
const makeApi = (saveTrip: (_trip: TripDto) => Promise<TripDto> = async (trip) => trip): TripSenderApi => ({ saveTrip: vi.fn(saveTrip), deleteTrip: vi.fn(async () => {}) })

beforeEach(() => {
  vi.clearAllMocks()
})

describe('sending trips', () => {
  it('sends what is waiting, once', async () => {
    const store = makeStore()
    const api = makeApi()
    await store.update((device) => deleteTrip(putTrip(putTrip(device, first), second), 'old'))
    await sendWaitingTrips(store, api, events)
    await sendWaitingTrips(store, api, events)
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
    await expect(sendWaitingTrips(store, api, events)).rejects.toThrow('No signal')
    expect(tripsToSend(await store.read())).toEqual([second])
  })

  it('tries again when the server says it is busy with it', async () => {
    const store = makeStore()
    await store.update((device) => putTrip(device, first))
    await expect(sendWaitingTrips(store, makeApi(async () => Promise.reject(new ApiError(409, 'Busy'))), events)).rejects.toThrow('Busy')
    expect(tripsToSend(await store.read())).toEqual([first])
  })

  it('sets a refused trip aside and sends the others', async () => {
    const store = makeStore()
    await store.update((device) => putTrip(putTrip(device, first), second))
    await sendWaitingTrips(store, makeApi(async (trip) => trip.id === first.id ? Promise.reject(new ApiError(400, 'No such bird')) : trip), events)
    expect((await store.read()).trips).toEqual([{ trip: first, isSent: false, problem: 'No such bird' }])
  })

  it('leaves a bird ticked while it was sending to go next time', async () => {
    const store = makeStore()
    await store.update((device) => putTrip(device, first))
    const changed = setCount(first, 'coot', 1)
    await sendWaitingTrips(store, makeApi(async (trip) => {
      await store.update((device) => putTrip(device, changed))
      return trip
    }), events)
    expect(tripsToSend(await store.read())).toEqual([changed])
    expect(markSaved(await store.read(), changed, changed.changedAt).trips).toEqual([])
  })
})
