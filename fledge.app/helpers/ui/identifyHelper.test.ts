import { describeNoticed, describeUnsure, fits, isAnythingNoticed, listChoices, nothingNoticed } from '@/helpers/ui/identifyHelper'
import { nameFromCode } from '@/helpers/ui/birdNameHelper'
import { Noticed } from '@/interfaces/Noticed'
import { BirdDto } from '@/interfaces/api/birds/BirdDto'
import { describe, expect, it } from 'vitest'

const coot: BirdDto = {
  code: 'coot', name: 'Coot', scientificName: 'Fulica atra', tip: '', description: '', sound: '', isSensitive: false,
  sizes: ['Pigeon'], colours: ['Black', 'White'], places: ['Water', 'WatersEdge'], actions: ['Swimming', 'Diving'],
}

const noticed = (some: Partial<Noticed>): Noticed => ({ ...nothingNoticed, ...some })

describe('fits', () => {
  it('needs everything they noticed to match', () => {
    expect(fits(coot, nothingNoticed)).toBe(true)
    expect(fits(coot, noticed({ size: 'Pigeon', place: 'Water', action: 'Diving', colours: ['Black', 'White'] }))).toBe(true)
    expect(fits(coot, noticed({ size: 'Goose', place: 'Water' }))).toBe(false)
    expect(fits(coot, noticed({ place: 'Sky' }))).toBe(false)
    expect(fits(coot, noticed({ action: 'Hovering' }))).toBe(false)
  })

  it('needs every colour, because each one was there', () => {
    expect(fits(coot, noticed({ colours: ['Black'] }))).toBe(true)
    expect(fits(coot, noticed({ colours: ['Black', 'Green'] }))).toBe(false)
  })
})

describe('listChoices', () => {
  it("leaves out places and actions that none of the birds would fit", () => {
    const choices = listChoices([coot])
    expect(choices.places.map((choice) => choice.value)).toEqual(['Water', 'WatersEdge'])
    expect(choices.actions.map((choice) => choice.value)).toEqual(['Swimming', 'Diving'])
    expect(choices.sizes).toHaveLength(4)
  })
})

describe('describeNoticed', () => {
  it('says it in words', () => {
    expect(describeNoticed(noticed({ size: 'Robin', place: 'Reeds', colours: ['Brown', 'White'] }))).toBe('Brown and white, robin-sized, in the reeds')
    expect(describeNoticed(noticed({ action: 'Hiding' }))).toBe('Staying hidden')
    expect(isAnythingNoticed(noticed({ colours: ['Brown'] }))).toBe(true)
    expect(isAnythingNoticed(nothingNoticed)).toBe(false)
  })
})

describe('describeUnsure', () => {
  it('names the birds it was between, or says what they noticed', () => {
    const unsure = { ...noticed({ colours: ['Brown'] }), id: '1', foundAt: '', candidates: ['common-tern', 'arctic-tern'] }
    expect(describeUnsure(unsure, nameFromCode)).toBe('Common tern or Arctic tern')
    expect(describeUnsure({ ...unsure, candidates: ['tufted-duck', 'scaup'] }, nameFromCode)).toBe('Tufted duck or scaup')
    expect(describeUnsure({ ...unsure, candidates: [] }, nameFromCode)).toBe('Brown')
  })
})
