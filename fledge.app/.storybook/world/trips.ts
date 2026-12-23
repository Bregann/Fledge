import { findBirds } from '@/helpers/trips/collectionHelper'
import { TripDto } from '@/interfaces/api/trips/TripDto'
import { SightingMethod, TripSightingDto } from '@/interfaces/api/trips/TripSightingDto'

// At Fairburn Ings (3) and Minsmere (6), with birds from storyBirds

const sighting = (code: string, count: number, method: SightingMethod, foundAt: string): TripSightingDto => ({ code, count, method, foundAt })

export const storyTrip: TripDto = {
  id: '5f0c7a52-1f0e-4f43-9a53-0c1d5a1f0b11',
  reserveId: 3,
  startedAt: '2026-12-14T10:12:00Z',
  endedAt: '2026-12-14T12:40:00Z',
  notes: 'Frosty. Ice on the main bay.',
  changedAt: '2026-12-14T12:40:00Z',
  sightings: [
    sighting('robin', 1, 'Seen', '2026-12-14T10:15:00Z'),
    sighting('coot', 24, 'Seen', '2026-12-14T10:20:00Z'),
    sighting('wren', 1, 'Heard', '2026-12-14T10:41:00Z'),
  ],
}

export const olderStoryTrip: TripDto = {
  id: 'a1d3a9f4-7b1c-4f0c-8a35-3e0f8f7f2c22',
  reserveId: 3,
  startedAt: '2025-05-04T08:30:00Z',
  endedAt: '2025-05-04T11:05:00Z',
  notes: '',
  changedAt: '2025-05-04T11:05:00Z',
  sightings: [sighting('avocet', 6, 'Seen', '2025-05-04T09:10:00Z'), sighting('robin', 2, 'Heard', '2025-05-04T08:40:00Z')],
}

export const minsmereStoryTrip: TripDto = {
  id: 'c2b7e6d8-2a44-4b0e-b0d6-91c4b7e53d33',
  reserveId: 6,
  startedAt: '2026-05-23T06:00:00Z',
  endedAt: '2026-05-23T09:00:00Z',
  notes: '',
  changedAt: '2026-05-23T09:00:00Z',
  sightings: [sighting('avocet', 1, 'Seen', '2026-05-23T06:30:00Z')],
}

/** The latest first */
export const storyTrips: TripDto[] = [storyTrip, minsmereStoryTrip, olderStoryTrip]

/** At Fairburn Ings: robin, coot and avocet seen, wren heard */
export const storyFound = findBirds([storyTrip, olderStoryTrip])

export const noBirds = findBirds([])
