import { describeSureness, HeardBird, isCalling, listHeard } from '@/helpers/sounds/heardHelper'
import { FoundBirds } from '@/helpers/trips/collectionHelper'
import { monthNames } from '@/helpers/ui/monthHelper'
import { BirdDto } from '@/interfaces/api/birds/BirdDto'
import { TripDto } from '@/interfaces/api/trips/TripDto'
import { ListedSound } from '@/interfaces/ListedSound'

interface ListeningPlace {
  birds: BirdDto[]
  /** The birds usually at the reserve this month. Empty when there's no list for it */
  usual: ReadonlySet<string>
  month: number
  foundBefore: FoundBirds
  trip: TripDto | null
  /** Birds put on the trip since this page was opened */
  added: ReadonlySet<string>
}

/** They can only take back what they added here, and not once it's been seen or counted as well */
const findOnTrip = (code: string, trip: TripDto | null, added: ReadonlySet<string>): ListedSound['onTrip'] => {
  const sighting = trip?.sightings.find((existing) => existing.code === code)

  if (trip === null) {
    return null
  }

  if (sighting === undefined) {
    return 'no'
  }

  return added.has(code) && sighting.method === 'Heard' && sighting.count === 1 ? 'added' : 'before'
}

/** What's been heard, ready to show. `now` is how long it's been listening for */
export const makeListedSounds = (heard: HeardBird[], now: number, { birds, usual, month, foundBefore, trip, added }: ListeningPlace): ListedSound[] =>
  listHeard(heard).flatMap((sound) => {
    const bird = birds.find((existing) => existing.code === sound.code)

    return bird === undefined ? [] : [{
      code: bird.code,
      name: bird.name,
      sound: bird.sound,
      sureness: describeSureness(sound.best),
      note: usual.size > 0 && !usual.has(bird.code) ? `Not usually here in ${monthNames[month]}` : null,
      isNew: !foundBefore.has(bird.code),
      isCalling: isCalling(sound, now),
      // It could have been anywhere in the three seconds before
      ago: now - sound.lastAt + 1.5,
      onTrip: findOnTrip(bird.code, trip, added),
    }]
  })
