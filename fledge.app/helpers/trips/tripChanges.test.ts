import { addToCount, canCarryOn, carryOnTrip, countOf, finishTrip, forgetUnsure, markPhotographed, newTrip, saveUnsure, setCount, setMethod, setNotes, settleUnsure, tickHeard } from '@/helpers/trips/tripChanges'
import { describe, expect, it } from 'vitest'

const at = (time: string) => new Date(`2026-12-23T${time}:00.000Z`)
const trip = newTrip(3, at('10:12'))

describe('newTrip', () => {
  it('starts now with a UUID of its own', () => {
    expect(trip).toMatchObject({ reserveId: 3, startedAt: '2026-12-23T10:12:00.000Z', endedAt: null, sightings: [] })
    expect(trip.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
    expect(newTrip(3).id).not.toBe(trip.id)
  })
})

describe('counting birds', () => {
  it('ticks a new bird as seen, and keeps when it was first found', () => {
    const twice = addToCount(addToCount(trip, 'coot', 1, at('10:20')), 'coot', 1, at('10:30'))
    expect(twice.sightings).toEqual([{ code: 'coot', count: 2, method: 'Seen', foundAt: '2026-12-23T10:20:00.000Z' }])
    expect(twice.changedAt).toBe('2026-12-23T10:30:00.000Z')
    expect(countOf(twice, 'coot')).toBe(2)
    expect(countOf(twice, 'robin')).toBe(0)
  })

  it('takes a bird off at none', () => {
    expect(addToCount(addToCount(trip, 'coot', 1), 'coot', -1).sightings).toEqual([])
    expect(addToCount(trip, 'coot', -1).sightings).toEqual([])
  })

  it('stops at the most the server takes', () => {
    expect(countOf(setCount(trip, 'starling', 5_000_000), 'starling')).toBe(99999)
  })

  it('changes how a bird was found without changing the rest', () => {
    const heard = setMethod(setCount(setCount(trip, 'coot', 3), 'wren', 1), 'wren', 'Heard')
    expect(heard.sightings.map(({ code, count, method }) => [code, count, method])).toEqual([['coot', 3, 'Seen'], ['wren', 1, 'Heard']])
  })

  it('dates a bird added to an old trip to when that trip ended', () => {
    const finished = finishTrip(trip, at('12:40'))
    expect(setCount(finished, 'coot', 1, new Date('2027-02-01T09:00:00Z')).sightings[0].foundAt).toBe('2026-12-23T12:40:00.000Z')
  })
})

describe('tickHeard', () => {
  it('ticks a bird as heard', () => {
    expect(tickHeard(trip, 'wren').sightings).toMatchObject([{ code: 'wren', count: 1, method: 'Heard' }])
  })

  it('leaves one alone that has been seen', () => {
    const seen = setCount(trip, 'wren', 2)
    expect(tickHeard(seen, 'wren')).toBe(seen)
  })
})

describe('photographing a bird', () => {
  it('ticks it, or changes heard to seen', () => {
    expect(markPhotographed(trip, 'coot').sightings).toMatchObject([{ code: 'coot', count: 1, method: 'Seen' }])
    expect(markPhotographed(setMethod(setCount(trip, 'coot', 3), 'coot', 'Heard'), 'coot').sightings).toMatchObject([{ count: 3, method: 'Seen' }])
  })

  it('changes nothing when it says so already', () => {
    const seen = setCount(trip, 'coot', 1)
    expect(markPhotographed(seen, 'coot')).toBe(seen)
  })
})

describe("a bird they aren't sure of", () => {
  const noticed = { size: 'Robin' as const, place: null, action: null, colours: ['Brown' as const] }
  const unsure = saveUnsure(trip, noticed, [], null, at('10:40'))
  const id = unsure.unsure[0].id

  it('is kept with what they noticed, and can be changed', () => {
    expect(unsure.unsure).toEqual([{ id, foundAt: '2026-12-23T10:40:00.000Z', ...noticed, candidates: [] }])
    const changed = saveUnsure(unsure, { ...noticed, place: 'Reeds' }, ['wren', 'dunnock'], id, at('11:00'))
    expect(changed.unsure).toEqual([{ id, foundAt: '2026-12-23T10:40:00.000Z', ...noticed, place: 'Reeds', candidates: ['wren', 'dunnock'] }])
  })

  it('becomes a sighting from when they saw it', () => {
    const settled = settleUnsure(unsure, id, 'wren', at('12:00'))
    expect(settled.unsure).toEqual([])
    expect(settled.sightings).toEqual([{ code: 'wren', count: 1, method: 'Seen', foundAt: '2026-12-23T10:40:00.000Z' }])
  })

  it('is one more of a bird they had already', () => {
    const settled = settleUnsure(setCount(unsure, 'wren', 2, at('10:20')), id, 'wren', at('12:00'))
    expect(settled.sightings).toMatchObject([{ count: 3, foundAt: '2026-12-23T10:20:00.000Z' }])
  })

  it('can be given up on', () => {
    expect(forgetUnsure(unsure, id).unsure).toEqual([])
  })
})

describe('changedAt', () => {
  it('always moves on, even when the clock goes back', () => {
    expect(setNotes(trip, 'Frosty', at('09:00')).changedAt).toBe('2026-12-23T10:12:00.001Z')
  })
})

describe('finishing', () => {
  it('ends it now', () => {
    expect(finishTrip(trip, at('12:40')).endedAt).toBe('2026-12-23T12:40:00.000Z')
  })

  it('ends one that was left running with its last bird', () => {
    const forgotten = addToCount(addToCount(trip, 'coot', 1, at('11:00')), 'robin', 1, at('11:30'))
    expect(finishTrip(forgotten, new Date('2026-12-29T08:00:00Z')).endedAt).toBe('2026-12-23T11:30:00.000Z')
    expect(finishTrip(trip, new Date('2026-12-29T08:00:00Z')).endedAt).toBe(trip.startedAt)
  })

  it('never ends before it starts', () => {
    expect(finishTrip(trip, at('09:00')).endedAt).toBe(trip.startedAt)
  })

  it('can be carried on for a while', () => {
    const finished = finishTrip(trip, at('12:40'))
    expect(canCarryOn(finished, at('13:00'))).toBe(true)
    expect(canCarryOn(finished, at('16:00'))).toBe(false)
    expect(canCarryOn(trip, at('13:00'))).toBe(false)
    expect(carryOnTrip(finished, at('13:00')).endedAt).toBeNull()
  })
})
