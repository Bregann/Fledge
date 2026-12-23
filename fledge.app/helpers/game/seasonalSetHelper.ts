import { FoundBirds, findBirds } from '@/helpers/trips/collectionHelper'
import { monthNames } from '@/helpers/ui/monthHelper'
import { TripPhoto } from '@/interfaces/TripPhoto'
import { SeasonalSetDto } from '@/interfaces/api/birds/SeasonalSetDto'
import { TripDto } from '@/interfaces/api/trips/TripDto'

export interface SetProgress {
  set: SeasonalSetDto
  /** The set's birds that they've found in season, in any year and at any reserve */
  found: FoundBirds
}

const monthOf = (time: string): number => new Date(time).getMonth() + 1

export const measureSet = (set: SeasonalSetDto, trips: TripDto[], photos: TripPhoto[]): SetProgress => ({
  set,
  found: findBirds(
    trips.map((trip) => ({ ...trip, sightings: trip.sightings.filter(({ code, foundAt }) => set.birds.includes(code) && set.months.includes(monthOf(foundAt))) })),
    photos
  ),
})

export const isFinished = ({ set, found }: SetProgress): boolean => found.size === set.birds.length

export const isInSeason = (set: SeasonalSetDto, now = new Date()): boolean => set.months.includes(now.getMonth() + 1)

/** "October to March" */
export const describeSeason = ({ months }: SeasonalSetDto): string => `${monthNames[months[0] - 1]} to ${monthNames[months[months.length - 1] - 1]}`
