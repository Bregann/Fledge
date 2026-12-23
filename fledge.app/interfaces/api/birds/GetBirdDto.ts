export interface GetBirdDto {
  code: string
  name: string
  scientificName: string
  tip: string
  description: string
  /** Left out of the lists from March to August, to keep its nests safe */
  isSensitive: boolean
}
