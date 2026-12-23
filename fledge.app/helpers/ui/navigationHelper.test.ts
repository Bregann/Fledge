import { describe, expect, it } from 'vitest'
import { activeDestination } from './navigationHelper'

describe('activeDestination', () => {
  it.each([
    ['/', 'map'],
    ['/trip', 'trip'],
    ['/collection', 'collection'],
    ['/reserve/12', 'map'],
    ['/bird/robin', 'map'],
    ['/account', null],
  ])('highlights the right button on %s', (pathname, expected) => {
    expect(activeDestination(pathname)).toBe(expected)
  })

  it('is the trip while working out a bird', () => {
    expect(activeDestination('/identify')).toBe('trip')
    expect(activeDestination('/compare')).toBe('trip')
  })
})
