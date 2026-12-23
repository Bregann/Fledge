import { Collected, measureFind } from '@/helpers/game/findHelper'
import { addToCount, newTrip } from '@/helpers/trips/tripChanges'
import { TripDto } from '@/interfaces/api/trips/TripDto'
import { describe, expect, it } from 'vitest'

const at = new Date('2026-12-23T10:00:00Z')
const tripTo = (reserveId: number, ...codes: string[]): TripDto => codes.reduce((trip, code) => addToCount(trip, code, 1, at), newTrip(reserveId, at))

const regulars = ['robin', 'wren', 'coot', 'teal']

const collected = (...trips: TripDto[]): Collected => ({
  trips, photos: [], regulars, sets: [{ code: 'winter', name: 'Winter', hint: '', months: [12], birds: ['teal', 'smew'] }],
})

describe('measureFind', () => {
  it('knows a bird that is new to them from one that is only new to the reserve', () => {
    const trip = tripTo(1, 'robin')
    expect(measureFind(trip, 'robin', collected(trip))).toMatchObject({ isNewHere: true, isNewEver: true })
    expect(measureFind(trip, 'robin', collected(trip, tripTo(2, 'robin')))).toMatchObject({ isNewHere: true, isNewEver: false })
    expect(measureFind(trip, 'robin', collected(trip, tripTo(1, 'robin')))).toMatchObject({ isNewHere: false, isNewEver: false })
  })

  it('earns a badge once', () => {
    const [first, second] = [tripTo(1, 'robin'), tripTo(1, 'robin', 'wren')]
    expect(measureFind(first, 'robin', collected(first)).badge).toBe('Bronze')
    expect(measureFind(second, 'wren', collected(second)).badge).toBe('Silver')
    // Found there before, so it changes nothing
    expect(measureFind(first, 'robin', collected(first, tripTo(1, 'robin'))).badge).toBeNull()
  })

  it("doesn't count a bonus bird towards the reserve", () => {
    const trip = tripTo(1, 'smew')
    expect(measureFind(trip, 'smew', collected(trip))).toMatchObject({ isRegular: false, badge: null, after: { found: 0, total: 4 } })
  })

  it('says when a set is finished, wherever the rest were found', () => {
    const trip = tripTo(1, 'teal')
    expect(measureFind(trip, 'teal', collected(trip)).finishedSets).toEqual([])
    expect(measureFind(trip, 'teal', collected(trip, tripTo(2, 'smew'))).finishedSets.map((set) => set.code)).toEqual(['winter'])
  })

  it('works before the rest has caught up with the tick', () => {
    const before = newTrip(1, at)
    expect(measureFind(addToCount(before, 'robin', 1, at), 'robin', collected(before)).after.found).toBe(1)
  })
})
