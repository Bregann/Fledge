import { PICTURE_SLICES, PITCHES, SoundSlice } from '@/helpers/sounds/soundPicture'
import { ListedSound } from '@/interfaces/ListedSound'

/** Two birds taking turns: one high and quick, one low and slow */
export const storySlices: SoundSlice[] = Array.from({ length: PICTURE_SLICES }, (_, time) => Array.from({ length: PITCHES }, (_unused, pitch) => {
  const high = 25 + Math.round(2 * Math.sin(time / 2))
  const low = 12 + Math.round(time % 40 / 10)

  if (time % 60 < 25 && time % 5 < 3 && Math.abs(pitch - high) <= 1) {
    return pitch === high ? 3 : 1
  }

  if (time % 40 > 15 && Math.abs(pitch - low) <= 1) {
    return pitch === low ? 2 : 1
  }

  return 0
}))

export const storySounds: ListedSound[] = [
  { code: 'robin', name: 'Robin', sound: 'Sweet, thin and rippling, with long pauses', sureness: 'Very likely', note: null, isNew: false, isCalling: false, ago: 7.5, onTrip: 'before' },
  { code: 'wren', name: 'Wren', sound: 'Very loud rattling song for a tiny bird', sureness: 'Likely', note: null, isNew: false, isCalling: false, ago: 6, onTrip: 'added' },
  { code: 'avocet', name: 'Avocet', sound: 'Clear, repeated kloo-it', sureness: 'Possible', note: 'Not usually here in December', isNew: true, isCalling: true, ago: 2, onTrip: 'no' },
]
