import { createSoundPicture, drawSlices, PICTURE_SLICES, PITCHES, SoundSlice } from '@/helpers/sounds/soundPicture'
import { SAMPLE_RATE } from '@/helpers/sounds/soundWindows'
import { describe, expect, it } from 'vitest'

/** Quiet hiss, the same every time, with a whistle over the second half */
const whistle = (hertz: number, seconds: number): Float32Array => {
  let seed = 1
  const start = SAMPLE_RATE * seconds / 2

  return Float32Array.from({ length: SAMPLE_RATE * seconds }, (_, index) => {
    seed = seed * 16807 % 2147483647
    return (seed / 2147483647 - 0.5) * 0.002 + (index < start ? 0 : 0.1 * Math.sin(2 * Math.PI * hertz * index / SAMPLE_RATE))
  })
}

const loudestPitch = (slice: SoundSlice) => slice.indexOf(Math.max(...slice))

describe('createSoundPicture', () => {
  it('leaves the background nearly empty and shows a whistle', () => {
    const slices = createSoundPicture()(whistle(4000, 4))
    const [quiet, loud] = [slices.slice(5, 30), slices.slice(33, 40)]

    expect(quiet.flat().filter((level) => level > 0).length / quiet.flat().length).toBeLessThan(0.06)
    loud.forEach((slice) => expect(Math.max(...slice)).toBe(3))
  })

  it('puts higher notes higher up', () => {
    const [low, high] = [500, 8000].map((hertz) => loudestPitch(createSoundPicture()(whistle(hertz, 2))[20]))
    expect(low).toBeLessThan(8)
    expect(high).toBeGreaterThan(PITCHES - 6)
  })

  it('makes the same slices however the pieces fall', () => {
    const sound = whistle(3000, 1)
    const picture = createSoundPicture()
    const slices = [...picture(sound.subarray(0, 1234)), ...picture(sound.subarray(1234, 20000)), ...picture(sound.subarray(20000))]
    expect(slices).toEqual(createSoundPicture()(sound))
  })
})

describe('drawSlices', () => {
  it('joins up a note and puts the latest at the right', () => {
    const quiet = Array<number>(PITCHES).fill(0)
    const note = quiet.with(0, 3)
    const [faint, , loud] = drawSlices([note, note, quiet, note])

    expect(faint).toBe('')
    expect(loud).toBe(`M${PICTURE_SLICES - 4} ${PITCHES - 0.5}h2M${PICTURE_SLICES - 1} ${PITCHES - 0.5}h1`)
  })
})
