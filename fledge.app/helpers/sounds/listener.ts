import { addScores, HeardBird } from '@/helpers/sounds/heardHelper'
import { createResampler } from '@/helpers/sounds/resampler'
import { createSoundPicture, PICTURE_SLICES, SoundSlice } from '@/helpers/sounds/soundPicture'
import { createSoundWindows, SAMPLE_RATE } from '@/helpers/sounds/soundWindows'
import { Microphone } from '@/interfaces/Microphone'
import { SoundEngine } from '@/interfaces/SoundEngine'
import { SoundModelDto } from '@/interfaces/api/sounds/SoundModelDto'

export type ListeningStatus =
  // Finding out whether the model's on this device, or getting it and the microphone ready
  | 'starting'
  | 'needsDownload' | 'downloading' | 'downloadFailed'
  | 'listening' | 'paused'
  // They won't let Fledge use the microphone
  | 'refused'
  | 'noMicrophone'
  | 'failed'

export interface ListeningState {
  status: ListeningStatus
  /** How much of the model has arrived, from 0 to 1 */
  downloaded: number
  /** How long it's listened for, without the pauses */
  seconds: number
  heard: HeardBird[]
  /** The last ten seconds, for the picture */
  slices: SoundSlice[]
}

/** Where they are when they aren't looking at the page: elsewhere in Fledge, or out of it */
export type Away = 'onAnotherPage' | 'outOfFledge'

export const notListening: ListeningState = { status: 'starting', downloaded: 0, seconds: 0, heard: [], slices: [] }

/** Slices to save up before showing them: four times a second looks live, and drawing every one would be a waste */
const SLICES_AT_ONCE = 4

/** Listens for birds: sound in from the microphone, through the model, out to whoever's subscribed. Nothing is kept or sent */
export const createListener = (createEngine: () => SoundEngine, createMicrophone: () => Microphone) => {
  const subscribers = new Set<() => void>()
  let state = notListening
  let engine: SoundEngine | null = null
  let microphone: Microphone | null = null
  let model: SoundModelDto | null = null
  let loading: Promise<void> | null = null
  /** The microphone's being asked for, which can put a question on the screen */
  let isAsking = false
  /** It would have started by itself, but they were somewhere else */
  let isWaiting = false
  const away = new Set<Away>()
  let usual: ReadonlySet<string> = new Set()
  // Goes up each time it starts or stops, so anything still being waited for knows it's too late
  let turn = 0

  const set = (changes: Partial<ListeningState>) => {
    state = { ...state, ...changes }
    subscribers.forEach((notify) => notify())
  }

  const stop = (status: ListeningStatus) => {
    turn += 1
    microphone?.stop()
    set({ status })
  }

  /** Passes sound to the model and the picture for as long as this turn lasts */
  const makeEar = (birds: [string, number][]) => {
    const places = birds.map(([, place]) => place)
    const windows = createSoundWindows()
    const picture = createSoundPicture()
    let resample: ReturnType<typeof createResampler> | null = null
    let isScoring = false
    let undrawn: SoundSlice[] = []

    const score = async (window: Float32Array, at: number, forTurn: number) => {
      isScoring = true

      try {
        const scores = await engine?.score(window, places)

        if (forTurn === turn && scores) {
          set({ heard: addScores(state.heard, Object.fromEntries(birds.map(([code], index) => [code, scores[index]])), usual, at) })
        }
      } catch {
        if (forTurn === turn) {
          stop('failed')
        }
      }

      isScoring = false
    }

    return (sound: Float32Array, sampleRate: number) => {
      resample ??= createResampler(sampleRate, SAMPLE_RATE)
      const samples = resample(sound)
      const window = windows.add(samples)
      undrawn.push(...picture(samples))
      state = { ...state, seconds: state.seconds + samples.length / SAMPLE_RATE }

      if (undrawn.length >= SLICES_AT_ONCE) {
        set({ slices: [...state.slices, ...undrawn].slice(-PICTURE_SLICES) })
        undrawn = []
      }

      // A slow phone misses a window rather than falling further and further behind
      if (window !== null && !isScoring) {
        void score(window, state.seconds, turn)
      }
    }
  }

  const start = async () => {
    if (engine === null || model === null) {
      return
    }

    isWaiting = false
    turn += 1
    const thisTurn = turn
    set({ status: 'starting' })

    try {
      loading ??= engine.load(model)
      await loading
    } catch {
      loading = null

      if (thisTurn === turn) {
        set({ status: 'failed' })
      }

      return
    }

    if (thisTurn !== turn) {
      return
    }

    const used = microphone ?? createMicrophone()
    microphone = used
    const hear = makeEar(Object.entries(model.birds))
    let result: ListeningStatus
    isAsking = true

    try {
      result = await used.start((sound, sampleRate) => thisTurn === turn && hear(sound, sampleRate)) ? 'listening' : 'refused'
    } catch {
      result = 'noMicrophone'
    }

    isAsking = false

    if (thisTurn === turn) {
      set({ status: result })
    } else if (microphone !== used || state.status === 'paused') {
      // They left while it was asking for the microphone
      used.stop()
    }
  }

  /** For starting by itself. Nobody expects a microphone to come on behind another page or another app */
  const startIfHere = async () => {
    if (away.size === 0) {
      await start()
    } else {
      isWaiting = true
      set({ status: 'paused' })
    }
  }

  return {
    subscribe: (notify: () => void) => {
      subscribers.add(notify)
      return () => void subscribers.delete(notify)
    },
    getState: () => state,
    /** The birds that are usually about, which it needs less convincing of */
    setUsual: (codes: ReadonlySet<string>) => {
      usual = codes
    },
    /** Starts listening straight away if the model's on this device already */
    open: async (wanted: SoundModelDto) => {
      const opened = createEngine()
      engine = opened
      model = wanted
      loading = null
      const isHere = await opened.isDownloaded(wanted).catch(() => false)

      if (engine !== opened) {
        return
      }

      if (isHere) {
        await startIfHere()
      } else {
        set({ status: 'needsDownload' })
      }
    },
    download: async () => {
      const wanted = engine

      if (wanted === null || model === null) {
        return
      }

      set({ status: 'downloading', downloaded: 0 })

      try {
        await wanted.download(model, (downloaded) => engine === wanted && set({ downloaded }))
      } catch {
        if (engine === wanted) {
          set({ status: 'downloadFailed' })
        }

        return
      }

      if (engine === wanted) {
        await startIfHere()
      }
    },
    start,
    /** Pauses when they go. If it became ready while they were away, it starts when they're back */
    setAway: (where: Away, isAway: boolean) => {
      if (!isAway) {
        away.delete(where)

        if (isWaiting && away.size === 0) {
          void start()
        }

        return
      }

      // Android's own question about the microphone takes them out of Fledge for a moment
      if (where === 'outOfFledge' && isAsking) {
        return
      }

      away.add(where)

      if (state.status === 'listening' || (state.status === 'starting' && engine !== null)) {
        stop('paused')
      }
    },
    pause: () => {
      if (state.status === 'listening') {
        stop('paused')
      }
    },
    close: () => {
      isWaiting = false
      stop('paused')
      engine?.close()
      engine = null
      microphone = null
      state = notListening
    },
  }
}
