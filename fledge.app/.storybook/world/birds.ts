import { GetBirdDto } from '@/interfaces/api/birds/GetBirdDto'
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

export const storyBird: GetBirdDto = {
  code: 'kingfisher',
  name: 'Kingfisher',
  scientificName: 'Alcedo atthis',
  tip: 'A blue streak, low over the water',
  description: 'Bright blue above and orange below, barely bigger than a sparrow, with a long dagger bill.',
  isSensitive: false,
}
