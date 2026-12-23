import { describe, expect, it } from 'vitest'
import { activeDestination, isEventPage } from './navigationHelper'

describe('activeDestination', () => {
  it.each([
    ['/', 'map'],
    ['/trip', 'trip'],
    ['/collection', 'collection'],
    ['/reserve/12', 'map'],
    ['/bird/robin', 'map'],
    ['/set/winter-wildfowl', 'collection'],
    ['/found', 'trip'],
    ['/account', null],
  ])('highlights the right button on %s', (pathname, expected) => {
    expect(activeDestination(pathname)).toBe(expected)
  })

  it('is the trip while working out a bird', () => {
    expect(activeDestination('/identify')).toBe('trip')
    expect(activeDestination('/compare')).toBe('trip')
    expect(activeDestination('/listen')).toBe('trip')
    expect(activeDestination('/photo/which')).toBe('trip')
  })
})

it('only gives the whole screen to a new bird', () => {
  expect(isEventPage('/found')).toBe(true)
  expect(isEventPage('/trip')).toBe(false)
})
