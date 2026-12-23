import { LIKELY, POSSIBLE, VERY_LIKELY } from '@/helpers/ui/likelihoodHelper'

/** How hard a bird is to find at one reserve, going by its best month there. The same bird can be common at another */
export const describeRarity = (monthlyFrequency: number[]): string => {
  const best = Math.max(...monthlyFrequency)

  if (best >= VERY_LIKELY) {
    return 'Common here'
  }

  if (best >= LIKELY) {
    return 'Fairly common here'
  }

  return best >= POSSIBLE ? 'Scarce here' : 'Rare here'
}
