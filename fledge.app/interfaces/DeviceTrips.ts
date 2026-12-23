import { TripDto } from '@/interfaces/api/trips/TripDto'

export interface DeviceTrip {
  trip: TripDto
  /** The server has this version. Only the open trip stays on the device once it's sent */
  isSent: boolean
  /** Why the server wouldn't take it. It isn't sent again until it's changed */
  problem: string | null
}

export interface DevicePhoto {
  id: string
  tripId: string
  /** The bird's code */
  code: string
  addedAt: string
  /** Why the server wouldn't take it */
  problem: string | null
}

/** What this device knows that the server may not */
export interface DeviceTrips {
  /** The trip on the Trip tab: one that's under way, or an old one being changed */
  openTripId: string | null
  trips: DeviceTrip[]
  /** Trips to delete once there's signal */
  deletedIds: string[]
  /** Photos the server hasn't got yet. Their files are in PhotoFiles */
  photos: DevicePhoto[]
  deletedPhotoIds: string[]
}
