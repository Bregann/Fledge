import { describeSeason, isFinished, isInSeason, measureSet } from '@/helpers/game/seasonalSetHelper'
import { newTrip } from '@/helpers/trips/tripChanges'
import { SeasonalSetDto } from '@/interfaces/api/birds/SeasonalSetDto'
import { TripDto } from '@/interfaces/api/trips/TripDto'
import { describe, expect, it } from 'vitest'

const winter: SeasonalSetDto = { code: 'winter', name: 'Winter', hint: '', months: [10, 11, 12, 1, 2, 3], birds: ['smew', 'teal'] }

const tripWith = (code: string, foundAt: string): TripDto => ({ ...newTrip(1, new Date(foundAt)), sightings: [{ code, count: 1, method: 'Seen', foundAt }] })

describe('measureSet', () => {
  it('only counts its birds, and only in season', () => {
    const { found } = measureSet(winter, [tripWith('teal', '2026-07-01T12:00:00Z'), tripWith('robin', '2026-12-01T12:00:00Z')], [])
    expect(found.size).toBe(0)
  })

  it('adds up over the years', () => {
    const progress = measureSet(winter, [tripWith('teal', '2025-01-10T12:00:00Z'), tripWith('smew', '2026-12-01T12:00:00Z')], [])
    expect(isFinished(progress)).toBe(true)
  })
})

describe('a season', () => {
  it('can go over the end of the year', () => {
    expect(describeSeason(winter)).toBe('October to March')
    expect(isInSeason(winter, new Date(2026, 1, 1))).toBe(true)
    expect(isInSeason(winter, new Date(2026, 5, 1))).toBe(false)
  })
})
