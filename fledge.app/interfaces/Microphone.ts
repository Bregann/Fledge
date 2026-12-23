export interface Microphone {
  /** False when they won't let Fledge use it. Rejects when there isn't one or something else has it */
  start: (_onSound: (_samples: Float32Array, _sampleRate: number) => void) => Promise<boolean>
  stop: () => void
}
