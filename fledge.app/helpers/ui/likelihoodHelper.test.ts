import { ReserveBirdDto } from '@/interfaces/api/birds/ReserveBirdDto'
import { describe, expect, it } from 'vitest'
import { describeLikelihood, describeMonth, listLikelyBirds } from './likelihoodHelper'

const bird = (name: string, january: number): ReserveBirdDto => ({
  code: name.toLowerCase(),
  name,
  tip: '',
  isRegular: true,
  monthlyFrequency: [january, ...Array<number>(11).fill(50)],
})

describe('describeLikelihood', () => {
  it.each([
    [97, 'Very likely'],
    [60, 'Very likely'],
    [59, 'Likely'],
    [30, 'Likely'],
    [29, 'Possible'],
    [10, 'Possible'],
    [9, 'Unlikely'],
    [1, 'Unlikely'],
    [0, 'Not reported'],
  ])('calls %i "%s"', (frequency, expected) => {
    expect(describeLikelihood(frequency)).toBe(expected)
  })
})

describe('listLikelyBirds', () => {
  it('puts the likeliest first, then goes by name, and leaves out birds with no records that month', () => {
    const birds = [bird('Wren', 40), bird('Swift', 0), bird('Robin', 90), bird('Coot', 40)]
    expect(listLikelyBirds(birds, 0).map(({ name }) => name)).toEqual(['Robin', 'Coot', 'Wren'])
  })
})

describe('describeMonth', () => {
  const winter = [80, 90, 20, 5, 0, 0, 0, 0, 5, 20, 40, 65]

  it('says when a better month is coming', () => {
    expect(describeMonth(winter, 11, false)).toBe('Very likely in December. Its best month here is February.')
  })

  it('says when this is the best month', () => {
    expect(describeMonth(winter, 1, false)).toBe('Very likely in February, its best month here.')
  })

  it('says when there are no reports', () => {
    expect(describeMonth(winter, 5, false)).toBe('Not reported in June. Its best month here is February.')
  })

  it("explains why a sensitive bird's breeding months are empty", () => {
    expect(describeMonth(winter, 2, true)).toContain('nests safe')
    expect(describeMonth(winter, 7, true)).toContain('nests safe')
    expect(describeMonth(winter, 8, true)).toBe('Unlikely in September. Its best month here is February.')
  })
})
