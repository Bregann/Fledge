import { expect, it } from 'vitest'
import { boundsOf, centreOf, circleAround } from './boundaryHelper'
import { milesBetween } from './distanceHelper'

it('covers every part of a boundary', () => {
  expect(boundsOf([
    [[[0, 52], [0.1, 52], [0.1, 52.1], [0, 52]]],
    [[[-0.5, 51.9], [-0.4, 51.9], [-0.4, 52], [-0.5, 51.9]]],
  ])).toEqual([-0.5, 51.9, 0.1, 52.1])
})

it('draws a circle that is as far from the middle all the way round', () => {
  const [[ring]] = circleAround([-4.7, 57.3], 1)

  expect(ring[0]).toEqual(ring[ring.length - 1])
  ring.forEach((point) => expect(milesBetween([-4.7, 57.3], point)).toBeCloseTo(0.621, 2))
})

it('finds the middle of what a map shows', () => {
  expect(centreOf([1, 52, 1.5, 52.5])).toEqual([1.25, 52.25])
})
