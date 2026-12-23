import { createSoundWindows, SAMPLE_RATE } from '@/helpers/sounds/soundWindows'
import { describe, expect, it } from 'vitest'

const second = (value: number) => new Float32Array(SAMPLE_RATE).fill(value)

describe('createSoundWindows', () => {
  it('gives the last three seconds, then again every second and a half', () => {
    const windows = createSoundWindows()
    const results = [1, 2, 3, 4, 5, 6].map((value) => windows.add(second(value)))

    expect(results.map((result) => result?.length ?? null)).toEqual([null, null, 96000, null, 96000, null])
    expect([results[4]?.[0], results[4]?.[40000], results[4]?.at(-1)]).toEqual([3, 4, 5])
  })

  it('gives copies, so one being worked on never changes', () => {
    const windows = createSoundWindows()
    const [first] = [windows.add(new Float32Array(96000).fill(1)), windows.add(new Float32Array(96000).fill(2))]
    expect(first?.at(-1)).toBe(1)
  })

  it('takes a piece longer than a window', () => {
    expect(createSoundWindows().add(new Float32Array(200000).fill(1))?.length).toBe(96000)
  })

  it('skips silence', () => {
    expect(createSoundWindows().add(new Float32Array(96000))).toBeNull()
  })

  it('starts again after a pause', () => {
    const windows = createSoundWindows()
    windows.add(new Float32Array(96000).fill(1))
    windows.clear()
    expect(windows.add(new Float32Array(64000).fill(2))).toBeNull()
    expect(windows.add(new Float32Array(32000).fill(3))?.[0]).toBe(2)
  })
})
