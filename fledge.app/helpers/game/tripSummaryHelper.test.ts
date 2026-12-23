import { Collected } from '@/helpers/game/findHelper'
import { describeGain, summariseTrip } from '@/helpers/game/tripSummaryHelper'
import { addToCount, newTrip, setMethod } from '@/helpers/trips/tripChanges'
import { TripPhoto } from '@/interfaces/TripPhoto'
import { describe, expect, it } from 'vitest'

const [then, now, later] = [new Date('2026-12-01T10:00:00Z'), new Date('2026-12-23T10:00:00Z'), new Date('2026-12-30T10:00:00Z')]

const earlier = setMethod(addToCount(addToCount(newTrip(1, then), 'wren', 1, then), 'coot', 1, then), 'wren', 'Heard', then)
const trip = ['coot', 'wren', 'teal', 'robin'].reduce((current, code) => addToCount(current, code, 1, now), newTrip(1, now))
const photo: TripPhoto = { id: 'p', tripId: trip.id, code: 'coot', addedAt: now.toISOString(), source: null, problem: null } as TripPhoto

const collected: Collected = {
  trips: [addToCount(newTrip(1, later), 'smew', 1, later), trip, earlier],
  photos: [photo],
  regulars: ['robin', 'wren', 'coot', 'smew', 'mallard', 'mute-swan', 'jay', 'jackdaw'],
  sets: [{ code: 'winter', name: 'Winter', hint: '', months: [12], birds: ['teal', 'smew'] }, { code: 'song', name: 'Song', hint: '', months: [5], birds: ['robin'] }],
}

describe('summariseTrip', () => {
  const { before, after, changes, sets } = summariseTrip(trip, collected)

  it('has new birds first, then ones found better', () => {
    expect(changes.map(({ bird, what }) => [bird.code, what])).toEqual([
      ['teal', 'New here: seen'],
      ['robin', 'New here: seen'],
      ['coot', 'Seen before, now photographed'],
      ['wren', 'Heard before, now seen'],
    ])
  })

  it('leaves out what was found on later trips', () => {
    expect([before.found, after.found]).toEqual([2, 3])
    expect(sets.map(({ set, found }) => [set.code, found.size])).toEqual([['winter', 1]])
  })
})

describe('describeGain', () => {
  const progress = (found: number) => ({ photographed: 0, seen: found, heard: 0, found, total: 70 })

  it('says how far they came', () => {
    expect(describeGain(progress(0), progress(5))).toBe('Your first birds here. 13 more for bronze.')
    expect(describeGain(progress(31), progress(33))).toBe('Up from 31 before this trip. 2 more for silver.')
    expect(describeGain(progress(31), progress(35))).toBe('Up from 31 before this trip. That earned you silver!')
    expect(describeGain(progress(33), progress(33))).toBe('The same as before this trip. 2 more for silver.')
  })
})
