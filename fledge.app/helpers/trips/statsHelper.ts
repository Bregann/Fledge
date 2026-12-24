import { findBirds } from '@/helpers/trips/collectionHelper'
import { FoundBird } from '@/interfaces/FoundBird'
import { TripPhoto } from '@/interfaces/TripPhoto'
import { TripDto } from '@/interfaces/api/trips/TripDto'
import { TripSightingDto } from '@/interfaces/api/trips/TripSightingDto'

export interface BirdTally {
  /** Everything they've counted on all of the trips. The same bird on two trips is two */
  count: number
  tripCount: number
}

export interface Stats {
  tripCount: number
  reserveCount: number
  /** Different birds */
  birdCount: number
  /** All the birds they've counted, one by one */
  counted: number
  /** The most counted first */
  birds: (BirdTally & { bird: FoundBird })[]
  /** The trip with the most different birds */
  fullestTrip: TripDto | null
  /** The most of one bird on one trip. Null when they've never counted more than one */
  biggestCount: { trip: TripDto, sighting: TripSightingDto } | null
  /** How many different birds they found in each month, January first */
  birdsByMonth: number[]
  /** The most visited first */
  reserves: { reserveId: number, tripCount: number, birdCount: number }[]
}

const yearOf = (trip: TripDto): number => new Date(trip.startedAt).getFullYear()

const countDifferent = (trips: TripDto[]): number => new Set(trips.flatMap((trip) => trip.sightings.map((sighting) => sighting.code))).size

/** The first of the best, so the latest trip wins a draw */
const findMost = <T>(items: T[], measure: (_item: T) => number): T | null => items
  .reduce<T | null>((most, item) => most === null || measure(item) > measure(most) ? item : most, null)

/** The years they've been out in, the latest first */
export const listYears = (trips: TripDto[]): number[] => [...new Set(trips.map(yearOf))].sort((a, b) => b - a)

export const filterByYear = (trips: TripDto[], year: number | null): TripDto[] => year === null ? trips : trips.filter((trip) => yearOf(trip) === year)

export const tallyBird = (code: string, trips: TripDto[]): BirdTally => {
  const sightings = trips.flatMap((trip) => trip.sightings.filter((sighting) => sighting.code === code))
  return { count: sightings.reduce((total, sighting) => total + sighting.count, 0), tripCount: sightings.length }
}

/** Everything the stats page shows about some trips, given the latest first */
export const measureStats = (trips: TripDto[], photos: TripPhoto[]): Stats => {
  const sightings = trips.flatMap((trip) => trip.sightings.map((sighting) => ({ trip, sighting })))
  const biggestCount = findMost(sightings, ({ sighting }) => sighting.count)
  const fullestTrip = findMost(trips, (trip) => trip.sightings.length)

  const birds = [...findBirds(trips, photos).values()]
    .map((bird) => ({ bird, ...tallyBird(bird.code, trips) }))
    .sort((a, b) => b.count - a.count || b.tripCount - a.tripCount || a.bird.code.localeCompare(b.bird.code))

  const reserves = [...new Set(trips.map((trip) => trip.reserveId))]
    .map((reserveId) => {
      const visits = trips.filter((trip) => trip.reserveId === reserveId)
      return { reserveId, tripCount: visits.length, birdCount: countDifferent(visits) }
    })
    .sort((a, b) => b.tripCount - a.tripCount || b.birdCount - a.birdCount)

  return {
    tripCount: trips.length,
    reserveCount: reserves.length,
    birdCount: birds.length,
    counted: birds.reduce((total, { count }) => total + count, 0),
    birds,
    fullestTrip: fullestTrip !== null && fullestTrip.sightings.length > 0 ? fullestTrip : null,
    biggestCount: biggestCount !== null && biggestCount.sighting.count > 1 ? biggestCount : null,
    birdsByMonth: Array.from({ length: 12 }, (_, month) => countDifferent(trips.filter((trip) => new Date(trip.startedAt).getMonth() === month))),
    reserves,
  }
}
