import { nameFromCode } from '@/helpers/ui/birdNameHelper'
import { BirdDto } from '@/interfaces/api/birds/BirdDto'
import { BirdAction, BirdColour, BirdPlace, BirdSize } from '@/interfaces/api/birds/BirdTraits'
import { LookalikesDto } from '@/interfaces/api/birds/LookalikesDto'
import { SeasonalSetDto } from '@/interfaces/api/birds/SeasonalSetDto'
import { ReserveBirdDto } from '@/interfaces/api/birds/ReserveBirdDto'

// Fairburn Ings, roughly. Every month differs, so the stories don't depend on today's date

const winter = [70, 72, 60, 30, 12, 8, 8, 10, 20, 40, 55, 66]
const summer = [0, 0, 5, 40, 80, 85, 82, 60, 20, 2, 0, 0]
const allYear = [97, 95, 96, 94, 92, 90, 84, 80, 88, 93, 95, 96]

const bird = (code: string, name: string, tip: string, monthlyFrequency: number[], isRegular = true): ReserveBirdDto => ({ code, name, tip, monthlyFrequency, isRegular })

export const storyBirds: ReserveBirdDto[] = [
  bird('avocet', 'Avocet', 'Upturned bill, black and white', summer),
  bird('blackbird', 'Blackbird', 'Yellow bill, all-black male', allYear.map((frequency) => frequency - 8)),
  bird('coot', 'Coot', 'White bill and forehead', allYear.map((frequency) => frequency - 4)),
  bird('goosander', 'Goosander', 'Long, low duck with a thin red bill', winter),
  bird('kingfisher', 'Kingfisher', 'A blue streak, low over the water', allYear.map((frequency) => frequency - 70)),
  bird('mute-swan', 'Mute swan', 'Orange bill with a black knob', allYear.map((frequency) => frequency - 6)),
  bird('reed-warbler', 'Reed warbler', 'Steady chatter deep in the reeds', summer.map((frequency) => Math.max(0, frequency - 10))),
  bird('robin', 'Robin', 'Orange-red face and breast', allYear),
  bird('smew', 'Smew', 'White with thin black cracks', winter.map((frequency) => Math.round(frequency / 12)), false),
  bird('teal', 'Teal', 'Tiny duck, green eye patch', winter.map((frequency) => frequency + 5)),
  bird('tufted-duck', 'Tufted duck', 'Black with white sides and a tuft', allYear.map((frequency) => frequency - 12)),
  bird('wren', 'Wren', 'Tiny, with a cocked tail', allYear.map((frequency) => frequency - 20)),
]

export const storyBird: BirdDto = {
  code: 'kingfisher',
  name: 'Kingfisher',
  scientificName: 'Alcedo atthis',
  tip: 'A blue streak, low over the water',
  description: 'Bright blue above and orange below, barely bigger than a sparrow, with a long dagger bill.',
  sound: 'High, piercing whistle, often before you see it',
  isSensitive: false,
  sizes: ['Robin'],
  colours: ['White', 'Orange', 'Blue'],
  places: ['WatersEdge', 'Reeds', 'Sky'],
  actions: ['Diving', 'Perched', 'Hovering'],
}

const looks = (code: string, sizes: BirdSize[], colours: BirdColour[], places: BirdPlace[], actions: BirdAction[]): BirdDto => ({
  code, name: nameFromCode(code), scientificName: '', tip: `How to know a ${code}`, description: '', sound: '', isSensitive: false, sizes, colours, places, actions,
})

/** The same birds and a goldeneye, with what someone might notice about them */
export const storyLooks: BirdDto[] = [
  looks('avocet', ['Pigeon'], ['Black', 'White'], ['Water', 'WatersEdge', 'Sky'], ['Wading', 'Flocking']),
  looks('blackbird', ['Blackbird'], ['Black', 'Brown', 'Orange', 'Yellow'], ['Trees', 'Ground'], ['Walking', 'Perched']),
  looks('coot', ['Pigeon'], ['Black', 'White'], ['Water', 'WatersEdge'], ['Swimming', 'Diving', 'Flocking']),
  looks('goldeneye', ['Pigeon'], ['Black', 'White', 'Brown', 'Grey', 'Green'], ['Water'], ['Swimming', 'Diving', 'Flocking']),
  looks('goosander', ['Goose'], ['Black', 'White', 'Grey', 'Orange', 'Green'], ['Water', 'WatersEdge'], ['Swimming', 'Diving']),
  looks('kingfisher', ['Robin'], ['White', 'Orange', 'Blue'], ['WatersEdge', 'Reeds', 'Sky'], ['Diving', 'Perched', 'Hovering']),
  looks('mute-swan', ['Goose'], ['Black', 'White', 'Orange'], ['Water', 'WatersEdge', 'Ground', 'Sky'], ['Swimming', 'Flocking']),
  looks('reed-warbler', ['Robin'], ['Brown'], ['Reeds'], ['Climbing', 'Hiding']),
  looks('robin', ['Robin'], ['Brown', 'Grey', 'Orange'], ['Trees', 'Ground'], ['Walking', 'Perched']),
  looks('smew', ['Pigeon'], ['Black', 'White', 'Grey', 'Orange'], ['Water'], ['Swimming', 'Diving']),
  looks('teal', ['Pigeon'], ['White', 'Brown', 'Grey', 'Orange', 'Green', 'Yellow'], ['Water', 'WatersEdge'], ['Swimming', 'Flocking']),
  looks('tufted-duck', ['Pigeon'], ['Black', 'White', 'Brown', 'Grey'], ['Water'], ['Swimming', 'Diving', 'Flocking']),
  looks('wren', ['Robin'], ['Brown'], ['Reeds', 'Trees', 'Ground'], ['Walking', 'Hiding']),
]

export const storyLookalikes: LookalikesDto[] = [
  {
    first: 'tufted-duck',
    second: 'goldeneye',
    note: 'Both dive, and both have yellow eyes.',
    checks: [
      { what: 'The face', first: 'All dark, with a tuft hanging off the back', second: 'A round white spot between eye and bill' },
      { what: 'Body', first: 'Black, with one clean white panel on the side', second: 'Mostly white, with black lines on the back' },
    ],
  },
  { first: 'robin', second: 'wren', note: null, checks: [{ what: 'Tail', first: 'Held level', second: 'Cocked up' }] },
]

export const storySets: SeasonalSetDto[] = [
  { code: 'winter-wildfowl', name: 'Winter wildfowl', hint: 'Ducks and geese from colder places.', months: [10, 11, 12, 1, 2, 3], birds: ['goosander', 'smew', 'teal', 'tufted-duck', 'mute-swan'] },
  { code: 'spring-song', name: 'Spring song', hint: 'Hearing one is enough.', months: [3, 4, 5, 6], birds: ['robin', 'wren'] },
]
