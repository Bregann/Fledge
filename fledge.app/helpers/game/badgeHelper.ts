import { CollectionProgress } from '@/helpers/trips/collectionHelper'
import { BadgeLevel } from '@/interfaces/BadgeLevel'

// The share of a reserve's birds that each one takes, lowest first
const shares: { level: BadgeLevel, share: number }[] = [
  { level: 'Bronze', share: 0.25 },
  { level: 'Silver', share: 0.5 },
  { level: 'Gold', share: 0.75 },
]

type Progress = Pick<CollectionProgress, 'found' | 'total'>

const birdsNeeded = (total: number, share: number): number => Math.ceil(total * share)

/** The best badge they've earned at a reserve */
export const findBadge = ({ found, total }: Progress): BadgeLevel | null => total === 0
  ? null
  : shares.findLast(({ share }) => found >= birdsNeeded(total, share))?.level ?? null

/** What's left to do there, e.g. "4 more for silver" */
export const describeNextBadge = ({ found, total }: Progress): string => {
  const next = shares.find(({ share }) => found < birdsNeeded(total, share))

  if (next !== undefined) {
    return `${birdsNeeded(total, next.share) - found} more for ${next.level.toLowerCase()}`
  }

  return found < total ? `${total - found} more for every bird` : 'Every bird found'
}

/** e.g. "Bronze. 4 more for silver" */
export const describeBadge = (progress: Progress): string => {
  const badge = findBadge(progress)
  return badge === null ? describeNextBadge(progress) : `${badge}. ${describeNextBadge(progress)}`
}
