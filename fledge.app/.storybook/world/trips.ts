import { CollectionProgress } from '@/helpers/trips/collectionHelper'
import { findBirds } from '@/helpers/trips/collectionHelper'
import { TripPhoto } from '@/interfaces/TripPhoto'
import { TripDto } from '@/interfaces/api/trips/TripDto'
import { SightingMethod, TripSightingDto } from '@/interfaces/api/trips/TripSightingDto'
import { UnsureSightingDto } from '@/interfaces/api/trips/UnsureSightingDto'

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
  unsure: [],
}

export const olderStoryTrip: TripDto = {
  id: 'a1d3a9f4-7b1c-4f0c-8a35-3e0f8f7f2c22',
  reserveId: 3,
  startedAt: '2025-05-04T08:30:00Z',
  endedAt: '2025-05-04T11:05:00Z',
  notes: '',
  changedAt: '2025-05-04T11:05:00Z',
  sightings: [sighting('avocet', 6, 'Seen', '2025-05-04T09:10:00Z'), sighting('robin', 2, 'Heard', '2025-05-04T08:40:00Z')],
  unsure: [],
}

export const minsmereStoryTrip: TripDto = {
  id: 'c2b7e6d8-2a44-4b0e-b0d6-91c4b7e53d33',
  reserveId: 6,
  startedAt: '2026-05-23T06:00:00Z',
  endedAt: '2026-05-23T09:00:00Z',
  notes: '',
  changedAt: '2026-05-23T09:00:00Z',
  sightings: [sighting('avocet', 1, 'Seen', '2026-05-23T06:30:00Z')],
  unsure: [],
}

/** The latest first */
export const storyTrips: TripDto[] = [storyTrip, minsmereStoryTrip, olderStoryTrip]

// Stands in for a photo of their own. Drawn here, so it can't be mistaken for one the app comes with
const drawing = (sky: string, bird: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="600" height="400" fill="${sky}"/><path d="M180 240q70-120 190-80l70-20-40 60q-20 110-140 90z" fill="${bird}"/></svg>`)}`
const source = (address: string) => ({ small: address, large: address })

export const storyUnsure: UnsureSightingDto[] = [
  { id: 'unsure-1', foundAt: '2026-12-14T11:20:00Z', size: 'Pigeon', place: 'Water', action: null, colours: ['Brown'], candidates: [] },
  { id: 'unsure-2', foundAt: '2026-12-14T11:42:00Z', size: null, place: null, action: null, colours: [], candidates: ['tufted-duck', 'goldeneye'] },
]

/** Both from the Fairburn Ings trip in December, the latest first */
export const storyPhotos: TripPhoto[] = [
  { id: 'photo-2', tripId: storyTrip.id, code: 'coot', addedAt: '2026-12-14T18:05:00Z', source: source(drawing('#9CC3D1', '#13272F')) },
  { id: 'photo-1', tripId: storyTrip.id, code: 'robin', addedAt: '2026-12-14T18:00:00Z', source: source(drawing('#DFEADB', '#B34000')) },
]

/** At Fairburn Ings: robin, coot and avocet seen, wren heard */
export const storyFound = findBirds([storyTrip, olderStoryTrip], [])

/** The same with photos of the robin and the coot */
export const storyFoundWithPhotos = findBirds([storyTrip, olderStoryTrip], storyPhotos)

export const noBirds = findBirds([], [])

/** How far they've got at a reserve with 70 birds to find */
export const storyProgress = (found: number): CollectionProgress => ({ photographed: 0, seen: found, heard: 0, found, total: 70 })
