import { BirdAction, BirdColour, BirdPlace, BirdSize } from '@/interfaces/api/birds/BirdTraits'

export interface BirdDto {
  code: string
  name: string
  scientificName: string
  tip: string
  description: string
  /** What it sounds like */
  sound: string
  /** Left out of the lists from March to August, to keep its nests safe */
  isSensitive: boolean
  sizes: BirdSize[]
  /** What stands out on either sex, in summer or winter */
  colours: BirdColour[]
  places: BirdPlace[]
  actions: BirdAction[]
}
