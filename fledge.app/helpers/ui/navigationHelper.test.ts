import { describe, expect, it } from 'vitest'
import { activeDestination, isEventPage } from './navigationHelper'

describe('activeDestination', () => {
  it.each([
    ['/', 'map'],
    ['/trip', 'trip'],
    ['/identify', 'identify'],
    ['/listen', 'listen'],
    ['/collection', 'collection'],
    ['/reserve/12', 'map'],
    ['/bird/robin', 'map'],
    ['/set/winter-wildfowl', 'collection'],
    ['/found', 'trip'],
    ['/account', null],
  ])('highlights the right button on %s', (pathname, expected) => {
    expect(activeDestination(pathname)).toBe(expected)
  })

  it('keeps to identifying and listening on the pages opened from them', () => {
    expect(activeDestination('/identify/12')).toBe('identify')
    expect(activeDestination('/compare')).toBe('identify')
    expect(activeDestination('/photo/which')).toBe('identify')
    expect(activeDestination('/listen/12')).toBe('listen')
  })
})

it('only gives the whole screen to a new bird', () => {
  expect(isEventPage('/found')).toBe(true)
  expect(isEventPage('/trip')).toBe(false)
})
