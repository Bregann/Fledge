import { describeRarity } from '@/helpers/game/rarityHelper'
import { expect, it } from 'vitest'

it('goes by the best month', () => {
  expect(describeRarity([90, 0, 0])).toBe('Common here')
  expect(describeRarity([0, 45, 3])).toBe('Fairly common here')
  expect(describeRarity([0, 0, 10])).toBe('Scarce here')
  expect(describeRarity([1, 9, 0])).toBe('Rare here')
})
