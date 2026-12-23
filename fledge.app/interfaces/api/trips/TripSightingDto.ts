/** The higher one beats the lower on a bird's card */
export type SightingMethod = 'Heard' | 'Seen'

export interface TripSightingDto {
  code: string
  count: number
  method: SightingMethod
  /** When the first one was ticked */
  foundAt: string
}
