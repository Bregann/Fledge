import { noDeviceTrips, putPhoto, putTrip } from '@/helpers/trips/deviceTrips'
import { newTrip } from '@/helpers/trips/tripChanges'
import { createTripStore, damagedTripsKey, tripStoreKey } from '@/helpers/trips/tripStore'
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

const makeEvents = () => ({ onSaveFailed: vi.fn(), onDamaged: vi.fn() })

const add = (reserveId: number) => {
  const trip = newTrip(reserveId)
  return (device: typeof noDeviceTrips) => putTrip(device, trip)
}

describe('trip store', () => {
  it('starts empty and remembers what it is told', async () => {
    const { storage } = makeStorage()
    await expect(createTripStore(storage, 'wren', makeEvents()).read()).resolves.toEqual(noDeviceTrips)
    const saved = await createTripStore(storage, 'wren', makeEvents()).update(add(1))
    await expect(createTripStore(storage, 'wren', makeEvents()).read()).resolves.toEqual(saved)
  })

  it('keeps every change made at once, and any made in another tab', async () => {
    const { storage } = makeStorage()
    const [here, there] = [createTripStore(storage, 'wren', makeEvents()), createTripStore(storage, 'wren', makeEvents())]
    await Promise.all([here.update(add(1)), here.update(add(2)), here.update(add(3))])
    await there.update(add(4))
    expect((await here.update(add(5))).trips.map((entry) => entry.trip.reserveId)).toEqual([1, 2, 3, 4, 5])
  })

  it('fills in what a trip from an earlier version of the app is missing', async () => {
    const { storage, items } = makeStorage()
    const { unsure, ...older } = newTrip(1)
    items.set(tripStoreKey('wren'), JSON.stringify({ trips: [{ trip: older, savedAt: null, problem: null }] }))
    expect((await createTripStore(storage, 'wren', makeEvents()).read()).trips[0].trip).toEqual({ ...older, unsure })
  })

  it("keeps each account's trips apart", async () => {
    const { storage } = makeStorage()
    await createTripStore(storage, 'wren', makeEvents()).update(add(1))
    await expect(createTripStore(storage, 'robin', makeEvents()).read()).resolves.toEqual(noDeviceTrips)
  })

  it('starts again if the saved copy is damaged, and keeps what was there', async () => {
    const { items, storage } = makeStorage()
    items.set(tripStoreKey('wren'), '{"trips": [')
    const events = makeEvents()
    const store = createTripStore(storage, 'wren', events)
    await expect(store.read()).resolves.toEqual(noDeviceTrips)
    expect((await store.update(add(1))).trips).toHaveLength(1)
    expect(items.get(damagedTripsKey('wren'))).toBe('{"trips": [')
    expect(events.onDamaged).toHaveBeenCalledOnce()
    // A photo's file could belong to one of the trips in there
    await expect(store.readPhotoIds()).resolves.toBeNull()
  })

  it('never saves over trips it could not read', async () => {
    const { storage } = makeStorage()
    await createTripStore(storage, 'wren', makeEvents()).update(add(1))
    const events = makeEvents()
    const getItem = vi.spyOn(storage, 'getItem').mockRejectedValue(new Error('Busy'))
    const store = createTripStore(storage, 'wren', events)
    await expect(store.read()).resolves.toEqual(noDeviceTrips)
    await expect(store.readPhotoIds()).resolves.toBeNull()
    await store.update(add(2))
    await store.update(add(3))
    expect(events.onSaveFailed).toHaveBeenCalledOnce()

    getItem.mockRestore()
    expect((await store.read()).trips.map((entry) => entry.trip.reserveId)).toEqual([1, 2, 3])
    await store.update(add(4))
    expect((await createTripStore(storage, 'wren', makeEvents()).read()).trips).toHaveLength(4)
  })

  it('carries on with the last copy when a later read fails', async () => {
    const { storage } = makeStorage()
    const store = createTripStore(storage, 'wren', makeEvents())
    await store.update(add(1))
    vi.spyOn(storage, 'getItem').mockRejectedValueOnce(new Error('Busy')).mockRejectedValueOnce(new Error('Busy'))
    await store.update(add(2))
    expect((await createTripStore(storage, 'wren', makeEvents()).read()).trips).toHaveLength(2)
  })

  it('says which photos are waiting', async () => {
    const { storage } = makeStorage()
    const store = createTripStore(storage, 'wren', makeEvents())
    await store.update((device) => putPhoto(device, { id: 'p1', tripId: 't1', code: 'coot', addedAt: '2026-12-23T11:00:00Z', problem: null }))
    await expect(store.readPhotoIds()).resolves.toEqual(['p1'])
  })

  it('carries on from memory when the device will not save, and says so once', async () => {
    const { storage } = makeStorage()
    const events = makeEvents()
    const store = createTripStore(storage, 'wren', events)
    vi.mocked(storage.setItem).mockRejectedValueOnce(new Error('Full')).mockRejectedValueOnce(new Error('Full'))
    await store.update(add(1))
    await store.update(add(2))
    expect(events.onSaveFailed).toHaveBeenCalledOnce()
    // Room again: everything is saved, not only the last
    await store.update(add(3))
    expect((await createTripStore(storage, 'wren', makeEvents()).read()).trips).toHaveLength(3)
  })
})
