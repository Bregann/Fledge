import { BirdAction, BirdColour, BirdPlace, BirdSize } from '@/interfaces/api/birds/BirdTraits'

/** What someone can say about a bird they don't know. Null or empty for anything they didn't notice */
export interface Noticed {
  size: BirdSize | null
  place: BirdPlace | null
  action: BirdAction | null
  colours: BirdColour[]
}
