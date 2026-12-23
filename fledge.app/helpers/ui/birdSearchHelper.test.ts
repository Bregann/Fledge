import { searchBirds } from '@/helpers/ui/birdSearchHelper'
import { describe, expect, it } from 'vitest'

const birds = ['Black-headed gull', 'Black-winged stilt', 'Blue tit', "Cetti's warbler", 'Great tit'].map((name) => ({ code: name.toLowerCase(), name, tip: '' }))
const names = (search: string) => searchBirds(birds, search).map((bird) => bird.name)

describe('searchBirds', () => {
  it('ignores capitals, hyphens and apostrophes', () => {
    expect(names('black headed')).toEqual(['Black-headed gull'])
    expect(names('CETTIS')).toEqual(["Cetti's warbler"])
  })

  it('puts words that start that way first', () => {
    expect(names('ti')).toEqual(['Blue tit', 'Great tit', 'Black-winged stilt', "Cetti's warbler"])
  })

  it('takes the words in any order', () => {
    expect(names('tit gr')).toEqual(['Great tit'])
  })

  it('finds nothing for a blank search', () => {
    expect(names('  ')).toEqual([])
    expect(names("'")).toEqual([])
  })
})
