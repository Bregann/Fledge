import { describeBadge, describeNextBadge, findBadge } from '@/helpers/game/badgeHelper'
import { describe, expect, it } from 'vitest'

describe('findBadge', () => {
  it('needs the whole share, rounding up', () => {
    // A quarter of 70 is 17.5
    expect(findBadge({ found: 17, total: 70 })).toBeNull()
    expect(findBadge({ found: 18, total: 70 })).toBe('Bronze')
    expect(findBadge({ found: 35, total: 70 })).toBe('Silver')
    expect(findBadge({ found: 53, total: 70 })).toBe('Gold')
  })

  it("has none where nobody's worked out what there is to find", () => {
    expect(findBadge({ found: 0, total: 0 })).toBeNull()
  })
})

describe('describeNextBadge', () => {
  it('counts down to the next one, then to every bird', () => {
    expect(describeNextBadge({ found: 0, total: 70 })).toBe('18 more for bronze')
    expect(describeNextBadge({ found: 53, total: 70 })).toBe('17 more for every bird')
    expect(describeNextBadge({ found: 70, total: 70 })).toBe('Every bird found')
  })

  it('puts the badge they have first', () => {
    expect(describeBadge({ found: 31, total: 70 })).toBe('Bronze. 4 more for silver')
    expect(describeBadge({ found: 2, total: 70 })).toBe('16 more for bronze')
  })
})
