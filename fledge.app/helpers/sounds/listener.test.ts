import { createListener } from '@/helpers/sounds/listener'
import { SoundModelDto } from '@/interfaces/api/sounds/SoundModelDto'
import { SoundEngine } from '@/interfaces/SoundEngine'
import { describe, expect, it, vi } from 'vitest'

const model: SoundModelDto = { version: 'v1', size: 100, birds: { robin: 5, wren: 9 } }

const setUp = (changes: Partial<SoundEngine> = {}, startMicrophone = async () => true) => {
  let onSound: (_samples: Float32Array, _sampleRate: number) => void = () => undefined
  const microphone = {
    start: vi.fn((callback: typeof onSound) => {
      onSound = callback
      return startMicrophone()
    }),
    stop: vi.fn(),
  }
  const engine = {
    isDownloaded: vi.fn(async () => true),
    download: vi.fn(async (_model: SoundModelDto, onProgress: (_share: number) => void) => onProgress(0.5)),
    load: vi.fn(async () => undefined),
    score: vi.fn(async () => [0.9, 0.1]),
    close: vi.fn(),
    ...changes,
  }
  const listener = createListener(() => engine, () => microphone)
  listener.setUsual(new Set(['robin']))

  return {
    listener,
    engine,
    microphone,
    hear: async (seconds: number, value = 0.1) => {
      onSound(new Float32Array(32000 * seconds).fill(value), 32000)
      await Promise.resolve()
      await new Promise((resolve) => setTimeout(resolve))
    },
  }
}

describe('createListener', () => {
  it('starts by itself when the model is on the device', async () => {
    const { listener, engine } = setUp()
    await listener.open(model)

    expect(engine.load).toHaveBeenCalledWith(model)
    expect(listener.getState().status).toBe('listening')
  })

  it('hears a bird after two windows, and times the sound', async () => {
    const { listener, engine, hear } = setUp()
    await listener.open(model)
    await hear(3)
    expect(listener.getState().heard.map((bird) => bird.isCertain)).toEqual([false])
    await hear(1.5)

    expect(engine.score).toHaveBeenLastCalledWith(expect.any(Float32Array), [5, 9])
    expect(listener.getState()).toMatchObject({ seconds: 4.5, heard: [{ code: 'robin', isCertain: true, lastAt: 4.5 }] })
    expect(listener.getState().slices.length).toBeGreaterThan(50)
  })

  it('asks before downloading, then carries on by itself', async () => {
    const { listener, engine } = setUp({ isDownloaded: async () => false })
    await listener.open(model)
    expect(listener.getState().status).toBe('needsDownload')
    expect(engine.load).not.toHaveBeenCalled()

    const seen: number[] = []
    listener.subscribe(() => seen.push(listener.getState().downloaded))
    await listener.download()

    expect(seen).toContain(0.5)
    expect(listener.getState().status).toBe('listening')
  })

  it('says when the download or the model fails', async () => {
    const reject = async () => Promise.reject(new Error('no'))
    const cutOff = setUp({ isDownloaded: async () => false, download: reject })
    await cutOff.listener.open(model)
    await cutOff.listener.download()
    expect(cutOff.listener.getState().status).toBe('downloadFailed')

    const broken = setUp({ load: reject })
    await broken.listener.open(model)
    expect(broken.listener.getState().status).toBe('failed')
  })

  it('stops the microphone when the model stops working', async () => {
    const { listener, microphone, hear } = setUp({ score: async () => Promise.reject(new Error('no')) })
    await listener.open(model)
    await hear(3)

    expect(listener.getState().status).toBe('failed')
    expect(microphone.stop).toHaveBeenCalled()
  })

  it('says when it cannot use the microphone', async () => {
    const refused = setUp({}, async () => false)
    await refused.listener.open(model)
    expect(refused.listener.getState().status).toBe('refused')

    const missing = setUp({}, async () => Promise.reject(new Error('no')))
    await missing.listener.open(model)
    expect(missing.listener.getState().status).toBe('noMicrophone')
  })

  it('pauses and carries on with what it had, without loading again', async () => {
    const { listener, engine, microphone, hear } = setUp()
    await listener.open(model)
    await hear(3)
    listener.pause()
    expect(microphone.stop).toHaveBeenCalled()
    await hear(3)
    expect(listener.getState()).toMatchObject({ status: 'paused', seconds: 3 })

    await listener.start()
    await hear(3)
    expect(listener.getState()).toMatchObject({ status: 'listening', seconds: 6, heard: [{ code: 'robin', isCertain: true }] })
    expect(engine.load).toHaveBeenCalledOnce()
  })

  it('skips a window while the model is still busy with the last', async () => {
    const { listener, engine, hear } = setUp({ score: vi.fn(() => new Promise<number[]>(() => undefined)) })
    await listener.open(model)
    await hear(3)
    await hear(1.5)
    expect(engine.score).toHaveBeenCalledOnce()
  })

  it('turns the microphone off if they leave while it is being asked for', async () => {
    let answer: (_isAllowed: boolean) => void = () => undefined
    const { listener, engine, microphone } = setUp({}, () => new Promise((resolve) => {
      answer = resolve
    }))
    const opening = listener.open(model)
    await vi.waitFor(() => expect(microphone.start).toHaveBeenCalled())
    listener.close()
    microphone.stop.mockClear()
    answer(true)
    await opening

    expect(microphone.stop).toHaveBeenCalled()
    expect(engine.close).toHaveBeenCalled()
    expect(listener.getState().status).toBe('starting')
  })

  it('waits until they are back if they leave while the model is downloading', async () => {
    let finish = () => {}
    const { listener, microphone } = setUp({
      isDownloaded: async () => false,
      download: () => new Promise<void>((resolve) => {
        finish = resolve
      }),
    })
    await listener.open(model)
    const downloading = listener.download()
    listener.setAway('outOfFledge', true)
    expect(listener.getState().status).toBe('downloading')
    finish()
    await downloading
    expect(listener.getState().status).toBe('paused')
    expect(microphone.start).not.toHaveBeenCalled()

    listener.setAway('outOfFledge', false)
    await vi.waitFor(() => expect(listener.getState().status).toBe('listening'))
    expect(microphone.start).toHaveBeenCalledOnce()
  })

  it('waits for them when it is opened behind another page, and stays paused once it has listened', async () => {
    const { listener, microphone } = setUp({})
    listener.setAway('onAnotherPage', true)
    await listener.open(model)
    expect(microphone.start).not.toHaveBeenCalled()

    listener.setAway('onAnotherPage', false)
    await vi.waitFor(() => expect(listener.getState().status).toBe('listening'))

    listener.setAway('onAnotherPage', true)
    listener.setAway('onAnotherPage', false)
    expect(listener.getState().status).toBe('paused')
    expect(microphone.start).toHaveBeenCalledOnce()
  })

  it('starts after a download if they came back in time', async () => {
    let finish = () => {}
    const { listener } = setUp({
      isDownloaded: async () => false,
      download: () => new Promise<void>((resolve) => {
        finish = resolve
      }),
    })
    await listener.open(model)
    const downloading = listener.download()
    listener.setAway('onAnotherPage', true)
    listener.setAway('onAnotherPage', false)
    finish()
    await downloading
    expect(listener.getState().status).toBe('listening')
  })

  it('does not start if they leave while the model is loading, and loads it once', async () => {
    let finish = () => {}
    const load = vi.fn(() => new Promise<undefined>((resolve) => {
      finish = () => resolve(undefined)
    }))
    const { listener, microphone } = setUp({ load })
    const opening = listener.open(model)
    await vi.waitFor(() => expect(load).toHaveBeenCalled())
    listener.setAway('onAnotherPage', true)
    const carryingOn = listener.start()
    finish()
    await Promise.all([opening, carryingOn])
    expect(microphone.start).toHaveBeenCalledOnce()
    expect(load).toHaveBeenCalledOnce()
  })

  it("carries on through Android's question about the microphone, but not if they go to another page", async () => {
    for (const [where, status] of [['outOfFledge', 'listening'], ['onAnotherPage', 'paused']] as const) {
      let answer: (_isAllowed: boolean) => void = () => undefined
      const { listener, microphone } = setUp({}, () => new Promise((resolve) => {
        answer = resolve
      }))
      const opening = listener.open(model)
      await vi.waitFor(() => expect(microphone.start).toHaveBeenCalled())
      listener.setAway(where, true)
      microphone.stop.mockClear()
      answer(true)
      await opening
      expect(listener.getState().status).toBe(status)
      expect(microphone.stop).toHaveBeenCalledTimes(status === 'paused' ? 1 : 0)
    }
  })
})
