import { expect, it } from 'vitest'
import { formatHectares, reserveMapUrl } from './reserveHelper'

it.each([
  [0.4, 'Under a hectare'],
  [1.2, '1 hectare'],
  [286.4, '286 hectares'],
  [12345.6, '12,346 hectares'],
])('writes %s hectares as "%s"', (hectares, expected) => {
  expect(formatHectares(hectares)).toBe(expected)
})

it('links to the place on Google Maps, latitude first', () => {
  expect(reserveMapUrl({ latitude: 52.24, longitude: 1.62 })).toBe('https://www.google.com/maps/search/?api=1&query=52.24,1.62')
})
