import { SoundModelDto } from '@/interfaces/api/sounds/SoundModelDto'

/** Runs the model that knows birds by sound, on this device */
export interface SoundEngine {
  isDownloaded: (_model: SoundModelDto) => Promise<boolean>
  /** Reports how much has arrived, from 0 to 1. Rejects if it doesn't all come through */
  download: (_model: SoundModelDto, _onProgress: (_share: number) => void) => Promise<void>
  /** Gets it ready, which takes a second or two */
  load: (_model: SoundModelDto) => Promise<void>
  /** Scores from 0 to 1 for the given places in the model's answer. One at a time */
  score: (_samples: Float32Array, _places: number[]) => Promise<number[]>
  close: () => void
}
