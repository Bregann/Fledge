import { describe, expect, it } from 'vitest'
import { activeDestination } from './navigationHelper'

describe('activeDestination', () => {
  it.each([
    ['/', 'map'],
    ['/trip', 'trip'],
    ['/collection', 'collection'],
    ['/account', null],
  ])('highlights the right button on %s', (pathname, expected) => {
    expect(activeDestination(pathname)).toBe(expected)
  })
})
