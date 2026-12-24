import { filterByYear, listYears, measureStats, tallyBird } from '@/helpers/trips/statsHelper'
import { TripDto } from '@/interfaces/api/trips/TripDto'
import { describe, expect, it } from 'vitest'

const makeTrip = (id: string, reserveId: number, day: string, birds: Record<string, number>): TripDto => ({
  id, reserveId, startedAt: `${day}T10:00:00Z`, endedAt: `${day}T12:00:00Z`, notes: '', changedAt: `${day}T12:00:00Z`,
  unsure: [],
  sightings: Object.entries(birds).map(([code, count]) => ({ code, method: 'Seen', count, foundAt: `${day}T11:00:00Z` })),
})

const december = makeTrip('c', 1, '2026-12-10', { robin: 2, coot: 40 })
const may = makeTrip('b', 2, '2026-05-10', { robin: 1, swift: 12, wren: 1 })
const lastDecember = makeTrip('a', 1, '2025-12-10', { robin: 3, wigeon: 40 })
const trips = [december, may, lastDecember]

describe('measureStats', () => {
  it('adds up the trips', () => {
    expect(measureStats(trips, [])).toMatchObject({ tripCount: 3, reserveCount: 2, birdCount: 5, counted: 99 })
  })

  it('puts the most counted birds first, with how many trips they were on', () => {
    const { birds } = measureStats(trips, [])
    expect(birds.map(({ bird, count, tripCount }) => [bird.code, count, tripCount])).toEqual([['coot', 40, 1], ['wigeon', 40, 1], ['swift', 12, 1], ['robin', 6, 3], ['wren', 1, 1]])
  })

  it('finds the best trips, and the latest one when they draw', () => {
    const { fullestTrip, biggestCount } = measureStats(trips, [])
    expect(fullestTrip).toBe(may)
    expect(biggestCount).toEqual({ trip: december, sighting: december.sightings[1] })
  })

  it('counts each bird once a month, whatever the year', () => {
    expect(measureStats(trips, []).birdsByMonth).toEqual([0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 3])
  })

  it('puts the most visited reserves first', () => {
    expect(measureStats(trips, []).reserves).toEqual([{ reserveId: 1, tripCount: 2, birdCount: 3 }, { reserveId: 2, tripCount: 1, birdCount: 3 }])
  })

  it('has no best trips before there is anything to beat', () => {
    expect(measureStats([makeTrip('d', 1, '2026-12-11', {})], [])).toMatchObject({ tripCount: 1, birdCount: 0, counted: 0, fullestTrip: null, biggestCount: null })
    expect(measureStats([makeTrip('d', 1, '2026-12-11', { robin: 1 })], []).biggestCount).toBeNull()
  })
})

describe('years', () => {
  it('lists the ones they went out in, the latest first', () => {
    expect(listYears(trips)).toEqual([2026, 2025])
    expect(filterByYear(trips, 2025)).toEqual([lastDecember])
    expect(filterByYear(trips, null)).toBe(trips)
  })
})

it('tallies one bird over all the trips', () => {
  expect(tallyBird('robin', trips)).toEqual({ count: 6, tripCount: 3 })
  expect(tallyBird('smew', trips)).toEqual({ count: 0, tripCount: 0 })
})
