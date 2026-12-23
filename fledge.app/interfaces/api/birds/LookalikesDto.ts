/** Two birds that are easily mixed up */
export interface LookalikesDto {
  /** The code of one */
  first: string
  second: string
  /** What to look at, the most useful first */
  checks: LookalikeCheckDto[]
  note: string | null
}

export interface LookalikeCheckDto {
  /** e.g. "The face" */
  what: string
  first: string
  second: string
}
