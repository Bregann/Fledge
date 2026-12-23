export type BirdMatch = 'Good' | 'Possible' | 'Unlikely'

export interface BirdSuggestionDto {
  code: string
  match: BirdMatch
  /** What in the photo fits the bird, and what doesn't */
  reason: string
}
