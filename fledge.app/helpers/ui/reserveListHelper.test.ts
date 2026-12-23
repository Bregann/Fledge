import { describe, expect, it } from 'vitest'
import { describeNoReserves, filterReserves, listReserves } from './reserveListHelper'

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

describe('filterReserves', () => {
  const leeds: [number, number] = [-1.55, 53.8]
  const filtered = (visits: 'all' | 'started' | 'notVisited', isNearby: boolean, position: [number, number] | null = leeds) => filterReserves(reserves, { visits, isNearby }, new Set([1, 3]), position).map(({ id }) => id)

  it('goes by where they have been and how far it is, together', () => {
    expect(filtered('all', false)).toEqual([1, 2, 3])
    expect(filtered('started', false)).toEqual([1, 3])
    expect(filtered('notVisited', false)).toEqual([2])
    expect(filtered('started', true)).toEqual([3])
  })

  it('leaves none out for distance without a position', () => {
    expect(filtered('all', true, null)).toEqual([1, 2, 3])
  })
})

describe('describeNoReserves', () => {
  it('says why there are none', () => {
    expect(describeNoReserves({ visits: 'started', isNearby: false })).toMatch(/Start a trip/)
    expect(describeNoReserves({ visits: 'all', isNearby: true })).toBe('There are no reserves within 25 miles of you.')
  })
})
