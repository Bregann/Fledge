/** One of their own photos of a bird on a trip, on the server or still on this device */
export interface TripPhoto {
  id: string
  tripId: string
  /** The bird's code */
  code: string
  addedAt: string
  /** Null for the moment it takes to find one that's still on this device */
  source: PhotoSource | null
}

export interface PhotoSource {
  /** For rings and grids */
  small: string
  large: string
}
