import { listReserveCollections } from '@/helpers/trips/reserveCollectionHelper'
import { newTrip, setCount } from '@/helpers/trips/tripChanges'
import { describe, expect, it } from 'vitest'

describe('listReserveCollections', () => {
  it('has each reserve once, the fullest first', () => {
    const trips = [setCount(newTrip(1), 'coot', 1), setCount(newTrip(2), 'coot', 1), setCount(setCount(newTrip(2), 'robin', 1), 'smew', 1)]
    expect(listReserveCollections(trips, [], [{ id: 2, regulars: ['coot', 'robin', 'teal'] }])).toEqual([
      { reserveId: 2, progress: { photographed: 0, seen: 2, heard: 0, found: 2, total: 3 }, tripCount: 2 },
      { reserveId: 1, progress: { photographed: 0, seen: 0, heard: 0, found: 0, total: 0 }, tripCount: 1 },
    ])
    expect(listReserveCollections([], [], [])).toEqual([])
  })
})
