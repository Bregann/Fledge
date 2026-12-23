import { createResampler } from '@/helpers/sounds/resampler'
import { describe, expect, it } from 'vitest'

const tone = (hertz: number, rate: number, seconds = 1): Float32Array =>
  Float32Array.from({ length: rate * seconds }, (_, index) => Math.sin(2 * Math.PI * hertz * index / rate))

const inPieces = (samples: Float32Array, size: number, resample: (_piece: Float32Array) => Float32Array): number[] => {
  const result: number[] = []

  for (let start = 0; start < samples.length; start += size) {
    result.push(...resample(samples.subarray(start, start + size)))
  }

  return result
}

const loudest = (samples: number[]): number => Math.max(...samples.slice(2000, -2000).map(Math.abs))

describe('createResampler', () => {
  it.each([48000, 44100, 16000])('keeps a note the same from %i Hz, however the pieces fall', (rate) => {
    const result = inPieces(tone(3000, rate), 777, createResampler(rate, 32000))
    const expected = tone(3000, 32000)

    expect(Math.abs(result.length - 32000)).toBeLessThan(30)
    expect(Math.max(...result.slice(1000, -1000).map((sample, index) => Math.abs(sample - expected[index + 1000])))).toBeLessThan(0.02)
  })

  it('takes out notes that are too high for the new rate', () => {
    const result = inPieces(tone(21000, 48000), 2048, createResampler(48000, 32000))
    expect(loudest(result)).toBeLessThan(0.05)
  })

  it('leaves sound alone that has the right rate already', () => {
    const samples = tone(1000, 32000)
    expect(createResampler(32000, 32000)(samples)).toBe(samples)
  })
})
