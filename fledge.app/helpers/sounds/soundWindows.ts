/** What the listening model was taught with */
export const SAMPLE_RATE = 32000

const WINDOW = 3 * SAMPLE_RATE
/** Half a window, so a call that's cut in two by one is whole in the next */
const STEP = WINDOW / 2

/** Quieter than any microphone: it's muted, and the model can hear birds in pure silence */
const SILENCE = 1e-4

/** Cuts sound up for the model: the last three seconds, each time another second and a half has come in */
export const createSoundWindows = () => {
  const recent = new Float32Array(WINDOW)
  let filled = 0
  let isNew = 0

  return {
    /** Null until there's another window's worth, or when it's silent */
    add: (samples: Float32Array): Float32Array | null => {
      const latest = samples.subarray(-WINDOW)
      recent.copyWithin(0, latest.length)
      recent.set(latest, WINDOW - latest.length)
      filled = Math.min(WINDOW, filled + samples.length)
      isNew += samples.length

      if (filled < WINDOW || isNew < STEP) {
        return null
      }

      isNew = 0
      return recent.some((sample) => Math.abs(sample) > SILENCE) ? recent.slice() : null
    },
    /** After a pause, so the sound before it isn't joined to the sound after */
    clear: () => {
      filled = 0
      isNew = 0
    },
  }
}
