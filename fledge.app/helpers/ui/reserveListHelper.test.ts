import { describe, expect, it } from 'vitest'
import { listReserves } from './reserveListHelper'

const reserves = [
  { id: 1, name: 'Titchwell Marsh', county: 'Norfolk', longitude: 0.62, latitude: 52.96 },
  { id: 2, name: "St Aidan's", county: 'West Yorkshire', longitude: -1.39, latitude: 53.75 },
  { id: 3, name: 'Fairburn Ings', county: 'North Yorkshire', longitude: -1.31, latitude: 53.74 },
]

const names = (search: string, position: [number, number] | null = null) => listReserves(reserves, search, position).map(({ reserve }) => reserve.name)

describe('listReserves', () => {
  it('goes by name without a position', () => {
    expect(names('')).toEqual(['Fairburn Ings', "St Aidan's", 'Titchwell Marsh'])
  })

  it('goes by distance with one', () => {
    const listed = listReserves(reserves, '', [-1.55, 53.8])

    expect(listed.map(({ reserve }) => reserve.id)).toEqual([2, 3, 1])
    expect(listed[0].miles).toBeGreaterThan(5)
    expect(listed[0].miles).toBeLessThan(10)
  })

  it('searches names and counties, in any order, without punctuation', () => {
    expect(names('st aidans')).toEqual(["St Aidan's"])
    expect(names('yorkshire fairburn')).toEqual(['Fairburn Ings'])
    expect(names('YORK')).toEqual(['Fairburn Ings', "St Aidan's"])
    expect(names('puffin')).toEqual([])
  })
})
