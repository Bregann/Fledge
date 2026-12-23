import { findLookalikes, findPair, findPairsAmong } from '@/helpers/ui/lookalikeHelper'
import { LookalikesDto } from '@/interfaces/api/birds/LookalikesDto'
import { describe, expect, it } from 'vitest'

const pair = (first: string, second: string): LookalikesDto => ({ first, second, note: null, checks: [{ what: 'Bill', first: `${first}'s`, second: `${second}'s` }] })
const lookalikes = [pair('dunlin', 'knot'), pair('dunlin', 'sanderling'), pair('rook', 'raven')]

describe('findLookalikes', () => {
  it('puts the bird asked about first', () => {
    expect(findLookalikes(lookalikes, 'dunlin').map((found) => found.second)).toEqual(['knot', 'sanderling'])
    expect(findLookalikes(lookalikes, 'knot')).toEqual([pair('knot', 'dunlin')])
    expect(findLookalikes(lookalikes, 'smew')).toEqual([])
  })
})

describe('findPair', () => {
  it('finds one whichever way round', () => {
    expect(findPair(lookalikes, 'raven', 'rook')?.checks[0].first).toBe("raven's")
    expect(findPair(lookalikes, 'raven', 'knot')).toBeUndefined()
  })
})

describe('findPairsAmong', () => {
  it('needs both birds, and starts with the likeliest', () => {
    expect(findPairsAmong(lookalikes, ['raven', 'sanderling', 'dunlin', 'knot'])).toEqual([lookalikes[1], lookalikes[0]])
  })
})
