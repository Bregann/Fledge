import { ReserveAreaDto } from '@/interfaces/api/reserves/ReserveAreaDto'
import { describe, expect, it } from 'vitest'
import { boundaryOfChoice, canSaveReserve, likeliestArea, suggestFields } from './newReserveHelper'

const area = (osm: string, changes: Partial<ReserveAreaDto> = {}): ReserveAreaDto => ({
  osm, name: 'Avocet Marsh', kind: 'Nature reserve', operator: null, areaHectares: 80, isAdded: false, boundary: [[[[1, 52], [1.01, 52], [1, 52.01], [1, 52]]]], ...changes,
})

const reserves = [
  { id: 1, name: 'Cley Marshes', county: 'Norfolk', longitude: 1.05, latitude: 52.96 },
  { id: 2, name: 'Minsmere', county: 'Suffolk', longitude: 1.62, latitude: 52.24 },
]

describe('likeliestArea', () => {
  it('skips the ones Fledge has', () => {
    expect(likeliestArea([area('way/1', { isAdded: true }), area('way/2')])).toEqual({ osm: 'way/2' })
  })

  it('falls back to a circle', () => {
    expect(likeliestArea([area('way/1', { isAdded: true })])).toEqual({ circle: 'medium' })
  })
})

describe('boundaryOfChoice', () => {
  it("is the area's own, or a circle around the place", () => {
    const areas = [area('way/1')]

    expect(boundaryOfChoice(areas, { osm: 'way/1' }, [1, 52])).toBe(areas[0].boundary)
    expect(boundaryOfChoice(areas, { osm: 'way/2' }, [1, 52])).toBeNull()
    expect(boundaryOfChoice(areas, { circle: 'small' }, [1, 52])?.[0][0]).toHaveLength(49)
  })
})

describe('suggestFields', () => {
  it('tidies the name from the map', () => {
    expect(suggestFields(area('way/1', { name: 'RSPB Avocet Marsh Nature Reserve' }), reserves, [1.1, 52.9])).toEqual({ name: 'Avocet Marsh', county: 'Norfolk', operator: 'RSPB' })
    expect(suggestFields(area('way/1', { name: 'Wren Wood Local Nature Reserve', operator: 'The council' }), reserves, [1.6, 52.2]))
      .toEqual({ name: 'Wren Wood', county: 'Suffolk', operator: 'The council' })
  })

  it("leaves out what it can't tell", () => {
    expect(suggestFields(undefined, reserves, [-5, 50])).toEqual({ name: '', county: '', operator: '' })
  })
})

it('needs a name and a county to save', () => {
  expect(canSaveReserve({ name: 'Avocet Marsh', county: 'Norfolk', operator: '' })).toBe(true)
  expect(canSaveReserve({ name: ' ', county: 'Norfolk', operator: '' })).toBe(false)
  expect(canSaveReserve({ name: 'Avocet Marsh', county: '', operator: '' })).toBe(false)
})
