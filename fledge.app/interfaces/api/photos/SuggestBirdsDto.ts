import { BirdSuggestionDto } from '@/interfaces/api/photos/BirdSuggestionDto'

export interface SuggestBirdsDto {
  /** Up to three, the best match first. None if there's no bird to be made out */
  suggestions: BirdSuggestionDto[]
  /** How many birds the photo was checked against */
  birdCount: number
}
