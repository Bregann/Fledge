import { describe, expect, it } from 'vitest'
import { moveMonth } from './monthHelper'

describe('moveMonth', () => {
  it.each([
    [5, 1, 6],
    [5, -1, 4],
    [11, 1, 0],
    [0, -1, 11],
  ])('moves month %i by %i to %i', (month, by, expected) => {
    expect(moveMonth(month, by)).toBe(expected)
  })
})
