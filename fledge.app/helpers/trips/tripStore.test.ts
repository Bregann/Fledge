import { noDeviceTrips, putTrip } from '@/helpers/trips/deviceTrips'
import { newTrip } from '@/helpers/trips/tripChanges'
import { createTripStore, tripStoreKey } from '@/helpers/trips/tripStore'
import { DataStorage } from '@/interfaces/DataStorage'
import { describe, expect, it, vi } from 'vitest'

const makeStorage = () => {
  const items = new Map<string, string>()
  const storage: DataStorage = {
    getItem: async (key) => items.get(key) ?? null,
    setItem: vi.fn(async (key, value) => {
      items.set(key, value)
    }),
    removeItem: async (key) => {
      items.delete(key)
    },
  }
  return { items, storage }
}

const add = (reserveId: number) => {
  const trip = newTrip(reserveId)
  return (device: typeof noDeviceTrips) => putTrip(device, trip)
}

describe('trip store', () => {
  it('starts empty and remembers what it is told', async () => {
    const { storage } = makeStorage()
    await expect(createTripStore(storage, 'wren', vi.fn()).read()).resolves.toEqual(noDeviceTrips)
    const saved = await createTripStore(storage, 'wren', vi.fn()).update(add(1))
    await expect(createTripStore(storage, 'wren', vi.fn()).read()).resolves.toEqual(saved)
  })

  it('keeps every change made at once, and any made in another tab', async () => {
    const { storage } = makeStorage()
    const [here, there] = [createTripStore(storage, 'wren', vi.fn()), createTripStore(storage, 'wren', vi.fn())]
    await Promise.all([here.update(add(1)), here.update(add(2)), here.update(add(3))])
    await there.update(add(4))
    expect((await here.update(add(5))).trips.map((entry) => entry.trip.reserveId)).toEqual([1, 2, 3, 4, 5])
  })

  it('fills in what a trip from an earlier version of the app is missing', async () => {
    const { storage, items } = makeStorage()
    const { unsure, ...older } = newTrip(1)
    items.set(tripStoreKey('wren'), JSON.stringify({ trips: [{ trip: older, savedAt: null, problem: null }] }))
    expect((await createTripStore(storage, 'wren', vi.fn()).read()).trips[0].trip).toEqual({ ...older, unsure })
  })

  it("keeps each account's trips apart", async () => {
    const { storage } = makeStorage()
    await createTripStore(storage, 'wren', vi.fn()).update(add(1))
    await expect(createTripStore(storage, 'robin', vi.fn()).read()).resolves.toEqual(noDeviceTrips)
  })

  it('starts again if the saved copy is damaged', async () => {
    const { items, storage } = makeStorage()
    items.set(tripStoreKey('wren'), '{"trips": [')
    await expect(createTripStore(storage, 'wren', vi.fn()).read()).resolves.toEqual(noDeviceTrips)
  })

  it('carries on from memory when the device will not save, and says so once', async () => {
    const { storage } = makeStorage()
    const onSaveFailed = vi.fn()
    const store = createTripStore(storage, 'wren', onSaveFailed)
    vi.mocked(storage.setItem).mockRejectedValueOnce(new Error('Full')).mockRejectedValueOnce(new Error('Full'))
    await store.update(add(1))
    await store.update(add(2))
    expect(onSaveFailed).toHaveBeenCalledOnce()
    // Room again: everything is saved, not only the last
    await store.update(add(3))
    expect((await createTripStore(storage, 'wren', vi.fn()).read()).trips).toHaveLength(3)
  })
})
