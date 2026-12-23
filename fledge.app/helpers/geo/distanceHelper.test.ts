import { describe, expect, it } from 'vitest'
import { formatMiles, milesBetween } from './distanceHelper'

describe('milesBetween', () => {
  it('measures London to Edinburgh at about 332 miles', () => {
    expect(milesBetween([-0.1278, 51.5074], [-3.1883, 55.9533])).toBeCloseTo(332, -1)
  })

  it('is nothing to the same place', () => {
    expect(milesBetween([1, 52], [1, 52])).toBe(0)
  })
})

describe('formatMiles', () => {
  it.each([
    [0.04, '0 miles'],
    [1.04, '1 mile'],
    [3.24, '3.2 miles'],
    [48.4, '48 miles'],
  ])('writes %s as %s', (miles, expected) => {
    expect(formatMiles(miles)).toBe(expected)
  })
})
