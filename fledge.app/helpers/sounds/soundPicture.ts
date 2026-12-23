import { SAMPLE_RATE } from '@/helpers/sounds/soundWindows'

/** One moment of sound: how loud each pitch is, from 0 (background) to 3, the lowest first */
export type SoundSlice = number[]

const SIZE = 2048
export const SLICES_PER_SECOND = SAMPLE_RATE / SIZE
export const PICTURE_SECONDS = 10
export const PICTURE_SLICES = Math.round(PICTURE_SECONDS * SLICES_PER_SECOND)

// From an owl's hoot to a goldcrest
const LOWEST = 300
const HIGHEST = 10000
export const PITCHES = 32

/** How far above the background each level starts, in decibels */
const LEVELS = [9, 16, 24]
/** How fast the background follows a noise that's come to stay, and one that's gone, in decibels a slice */
const RISE = 0.15
const FALL = 1

/** The bins of the transform that make up each pitch. Each pitch is the same step up from the last, as ears hear it */
const edges = Array.from({ length: PITCHES + 1 }, (_, index) => LOWEST * (HIGHEST / LOWEST) ** (index / PITCHES) * SIZE / SAMPLE_RATE)
const bins = edges.slice(0, -1).map((edge, index) => {
  const first = Math.round(edge)
  return { first, last: Math.max(first, Math.round(edges[index + 1]) - 1) }
})

const fade = Float32Array.from({ length: SIZE }, (_, index) => 0.5 - 0.5 * Math.cos(2 * Math.PI * index / SIZE))

/** A plain fast Fourier transform, in place */
const transform = (real: Float32Array, imaginary: Float32Array): void => {
  for (let index = 1, swap = 0; index < SIZE; index++) {
    let bit = SIZE >> 1

    for (; swap & bit; bit >>= 1) {
      swap ^= bit
    }

    swap ^= bit

    if (index < swap) {
      [real[index], real[swap]] = [real[swap], real[index]]
    }
  }

  for (let length = 2; length <= SIZE; length <<= 1) {
    const angle = -2 * Math.PI / length

    for (let offset = 0; offset < length / 2; offset++) {
      const cos = Math.cos(angle * offset)
      const sin = Math.sin(angle * offset)

      for (let start = offset; start < SIZE; start += length) {
        const pair = start + length / 2
        const realPart = real[pair] * cos - imaginary[pair] * sin
        const imaginaryPart = real[pair] * sin + imaginary[pair] * cos
        real[pair] = real[start] - realPart
        imaginary[pair] = imaginary[start] - imaginaryPart
        real[start] += realPart
        imaginary[start] += imaginaryPart
      }
    }
  }
}

/** Turns sound into slices as it comes in, measured against the background so wind doesn't fill the picture */
export const createSoundPicture = (): (_samples: Float32Array) => SoundSlice[] => {
  const waiting = new Float32Array(SIZE)
  let count = 0
  let background: number[] | null = null

  const makeSlice = (): SoundSlice => {
    const real = waiting.map((sample, index) => sample * fade[index])
    const imaginary = new Float32Array(SIZE)
    transform(real, imaginary)

    const loudness = bins.map(({ first, last }) => {
      let power = 0

      for (let bin = first; bin <= last; bin++) {
        power = Math.max(power, real[bin] ** 2 + imaginary[bin] ** 2)
      }

      return 10 * Math.log10(power + 1e-6)
    })

    const before: number[] = background ?? loudness
    background = loudness.map((level, pitch) => Math.min(before[pitch] + RISE, Math.max(before[pitch] - FALL, level)))

    return loudness.map((level, pitch) => LEVELS.filter((above) => level - before[pitch] >= above).length)
  }

  return (samples) => {
    const slices: SoundSlice[] = []

    for (let taken = 0; taken < samples.length;) {
      const piece = samples.subarray(taken, taken + SIZE - count)
      waiting.set(piece, count)
      count += piece.length
      taken += piece.length

      if (count === SIZE) {
        slices.push(makeSlice())
        count = 0
      }
    }

    return slices
  }
}

/** One path for each level, on a grid one wide for each slice and one high for each pitch. The latest slice is at the right */
export const drawSlices = (slices: SoundSlice[]): string[] => LEVELS.map((_, index) => {
  const level = index + 1
  const start = PICTURE_SLICES - slices.length
  const strokes: string[] = []

  for (let pitch = 0; pitch < PITCHES; pitch++) {
    for (let from = 0; from < slices.length; from++) {
      if (slices[from][pitch] === level) {
        let to = from + 1

        while (to < slices.length && slices[to][pitch] === level) {
          to++
        }

        strokes.push(`M${start + from} ${PITCHES - pitch - 0.5}h${to - from}`)
        from = to
      }
    }
  }

  return strokes.join('')
})
