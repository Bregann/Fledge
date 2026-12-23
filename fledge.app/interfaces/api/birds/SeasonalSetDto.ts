/** Birds to find at one time of year, at any reserve */
export interface SeasonalSetDto {
  /** e.g. "winter-wildfowl" */
  code: string
  name: string
  /** What they have in common, and where to look */
  hint: string
  /** The months a bird has to be found in to count, first to last, from 1 for January */
  months: number[]
  /** Their codes */
  birds: string[]
}
