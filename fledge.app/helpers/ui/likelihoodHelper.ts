import { monthNames } from '@/helpers/ui/monthHelper'
import { ReserveBirdDto } from '@/interfaces/api/birds/ReserveBirdDto'

// Percentages of the month's most reported bird, which is on nearly every visit's list
export const VERY_LIKELY = 60
export const LIKELY = 30
export const POSSIBLE = 10

// Nests are kept quiet in these months. The server leaves the records out
const FIRST_BREEDING_MONTH = 2
const LAST_BREEDING_MONTH = 7

/** How good the chances of finding a bird are, in words */
export const describeLikelihood = (frequency: number): string => {
  if (frequency >= VERY_LIKELY) {
    return 'Very likely'
  }

  if (frequency >= LIKELY) {
    return 'Likely'
  }

  if (frequency >= POSSIBLE) {
    return 'Possible'
  }

  return frequency > 0 ? 'Unlikely' : 'Not reported'
}

/** The birds reported in a month, the likeliest first */
export const listLikelyBirds = (birds: ReserveBirdDto[], month: number): ReserveBirdDto[] => birds
  .filter((bird) => bird.monthlyFrequency[month] > 0)
  .sort((a, b) => b.monthlyFrequency[month] - a.monthlyFrequency[month] || a.name.localeCompare(b.name))

/** What a bird's months say about looking for it now, e.g. "Likely in December. Its best month is February." */
export const describeMonth = (monthlyFrequency: number[], month: number, isSensitive: boolean): string => {
  if (isSensitive && month >= FIRST_BREEDING_MONTH && month <= LAST_BREEDING_MONTH) {
    return 'Fledge leaves this bird out from March to August, to keep its nests safe.'
  }

  const highest = Math.max(...monthlyFrequency)
  const now = `${describeLikelihood(monthlyFrequency[month])} in ${monthNames[month]}`

  return monthlyFrequency[month] === highest
    ? `${now}, its best month here.`
    : `${now}. Its best month here is ${monthNames[monthlyFrequency.indexOf(highest)]}.`
}
