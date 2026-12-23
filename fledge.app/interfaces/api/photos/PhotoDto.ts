export interface PhotoDto {
  id: string
  tripId: string
  /** The bird's code */
  code: string
  /** Goes in its address (see photoAddresses) */
  key: string
  addedAt: string
}
