import { findBirds, findNewBirds, makeLifeList, measureProgress } from '@/helpers/trips/collectionHelper'
import { TripPhoto } from '@/interfaces/TripPhoto'
import { TripDto } from '@/interfaces/api/trips/TripDto'
import { SightingMethod } from '@/interfaces/api/trips/TripSightingDto'
import { describe, expect, it } from 'vitest'

const makeTrip = (id: string, reserveId: number, day: string, birds: Record<string, SightingMethod>): TripDto => ({
  id, reserveId, startedAt: `${day}T10:00:00Z`, endedAt: `${day}T12:00:00Z`, notes: '', changedAt: `${day}T12:00:00Z`,
  unsure: [],
  sightings: Object.entries(birds).map(([code, method]) => ({ code, method, count: 1, foundAt: `${day}T11:00:00Z` })),
})

const november = makeTrip('a', 1, '2026-11-01', { wren: 'Heard', coot: 'Seen' })
const december = makeTrip('b', 1, '2026-12-01', { wren: 'Seen', coot: 'Heard', robin: 'Heard' })
const elsewhere = makeTrip('c', 2, '2026-10-01', { robin: 'Heard', smew: 'Seen' })
const trips = [december, november, elsewhere]

describe('findBirds', () => {
  it('keeps the best each bird has been found, and where that was first', () => {
    const birds = findBirds(trips, [])
    expect(birds.get('wren')).toEqual({ code: 'wren', state: 'Seen', foundAt: '2026-12-01T11:00:00Z', reserveId: 1, photo: null })
    expect(birds.get('coot')).toMatchObject({ state: 'Seen', foundAt: '2026-11-01T11:00:00Z' })
    expect(birds.get('robin')).toMatchObject({ reserveId: 2, foundAt: '2026-10-01T11:00:00Z' })
  })
})

const makePhoto = (id: string, tripId: string, code: string): TripPhoto => ({ id, tripId, code, addedAt: '2026-12-02T10:00:00Z', source: null })

describe('photos', () => {
  it('make the best card, with the latest one on it', () => {
    const latest = makePhoto('2', 'a', 'coot')
    const birds = findBirds(trips, [latest, makePhoto('1', 'a', 'coot')])
    expect(birds.get('coot')).toEqual({ code: 'coot', state: 'Photographed', foundAt: '2026-11-01T11:00:00Z', reserveId: 1, photo: latest })
    expect(birds.get('wren')).toMatchObject({ state: 'Seen', photo: null })
  })

  it('count apart from birds that were only seen', () => {
    const found = findBirds([november, december], [makePhoto('1', 'b', 'wren')])
    expect(measureProgress(found, ['wren', 'coot', 'robin', 'teal'])).toEqual({ photographed: 1, seen: 1, heard: 1, found: 3, total: 4 })
  })
})

describe('makeLifeList', () => {
  it('has each bird once, the newest first', () => {
    expect(makeLifeList(trips, []).map((bird) => bird.code)).toEqual(['wren', 'coot', 'robin', 'smew'])
    expect(makeLifeList([], [])).toEqual([])
  })
})

describe('measureProgress', () => {
  it('counts only the regulars', () => {
    expect(measureProgress(findBirds([november, december], []), ['wren', 'robin', 'teal'])).toEqual({ photographed: 0, seen: 1, heard: 1, found: 2, total: 3 })
  })
})

describe('findNewBirds', () => {
  it("has the birds not found at that reserve on an earlier trip", () => {
    expect(findNewBirds(december, trips)).toEqual(['robin'])
    expect(findNewBirds(november, trips)).toEqual(['wren', 'coot'])
  })
})
