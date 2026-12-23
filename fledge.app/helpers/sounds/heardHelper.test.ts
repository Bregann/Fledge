import { addScores, describeSureness, formatListened, HeardBird, isCalling, listHeard } from '@/helpers/sounds/heardHelper'
import { describe, expect, it } from 'vitest'

const usual = new Set(['robin', 'wren'])
const listen = (...windows: [number, Record<string, number>][]) => windows.reduce<HeardBird[]>((heard, [at, scores]) => addScores(heard, scores, usual, at), [])
const codes = (heard: HeardBird[]) => listHeard(heard).map((bird) => bird.code)

describe('addScores', () => {
  it('believes a bird once it has been heard twice', () => {
    expect(codes(listen([3, { robin: 0.9 }]))).toEqual([])
    expect(codes(listen([3, { robin: 0.9 }], [4.5, { robin: 0.4 }]))).toEqual(['robin'])
  })

  it('needs the two to be close together', () => {
    expect(codes(listen([3, { robin: 0.9 }], [60, { robin: 0.9 }]))).toEqual([])
    expect(codes(listen([3, { robin: 0.9 }], [60, { robin: 0.9 }], [61.5, { robin: 0.9 }]))).toEqual(['robin'])
  })

  it('asks more of a bird that is not usual here', () => {
    expect(codes(listen([3, { robin: 0.4, smew: 0.4 }], [4.5, { robin: 0.4, smew: 0.4 }]))).toEqual(['robin'])
    expect(codes(listen([3, { smew: 0.7 }], [4.5, { smew: 0.7 }]))).toEqual(['smew'])
  })

  it('keeps birds in the order they were heard, at their best', () => {
    const heard = listen([3, { wren: 0.5 }], [4.5, { robin: 0.6 }], [6, { robin: 0.9 }], [7.5, { wren: 0.4 }], [9, { robin: 0.5 }])

    expect(codes(heard)).toEqual(['robin', 'wren'])
    expect(listHeard(heard)[0]).toMatchObject({ best: 0.9, lastAt: 9 })
  })

  it('gives the same list back when nothing called', () => {
    const heard = listen([3, { robin: 0.9 }])
    expect(addScores(heard, { robin: 0.1 }, usual, 4.5)).toBe(heard)
  })
})

it('knows which birds are calling now', () => {
  const bird: HeardBird = { code: 'robin', best: 0.9, lastAt: 10, isCertain: true }
  expect([isCalling(bird, 12), isCalling(bird, 20)]).toEqual([true, false])
})

it('says how sure it is', () => {
  expect([0.95, 0.6, 0.4].map(describeSureness)).toEqual(['Very likely', 'Likely', 'Possible'])
})

it('writes the time', () => {
  expect([0, 42.8, 725].map(formatListened)).toEqual(['0:00', '0:42', '12:05'])
})
