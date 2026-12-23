import { expect, it } from 'vitest'
import { boundsOf } from './boundaryHelper'

it('covers every part of a boundary', () => {
  expect(boundsOf([
    [[[0, 52], [0.1, 52], [0.1, 52.1], [0, 52]]],
    [[[-0.5, 51.9], [-0.4, 51.9], [-0.4, 52], [-0.5, 51.9]]],
  ])).toEqual([-0.5, 51.9, 0.1, 52.1])
})
