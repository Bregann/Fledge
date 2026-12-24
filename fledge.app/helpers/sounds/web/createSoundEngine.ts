import { modelUrl } from '@/helpers/sounds/modelUrl'
import { SoundEngine } from '@/interfaces/SoundEngine'

interface WorkerMessage {
  id: number
  result?: unknown
  error?: string
  progress?: number
}

interface Request {
  resolve: (_result: never) => void
  reject: (_error: Error) => void
  onProgress?: (_share: number) => void
}

/** Talks to public/sound-engine/worker.js, which does the work */
export const createSoundEngine = (): SoundEngine => {
  const worker = new Worker('/sound-engine/worker.js', { type: 'module' })
  const waiting = new Map<number, Request>()
  let lastId = 0

  const rejectAll = (reason: string) => {
    waiting.forEach(({ reject }) => reject(new Error(reason)))
    waiting.clear()
  }

  worker.onerror = () => rejectAll("The listening worker couldn't start")
  worker.onmessage = ({ data: { id, result, error, progress } }: MessageEvent<WorkerMessage>) => {
    const request = waiting.get(id)

    if (progress !== undefined) {
      request?.onProgress?.(progress)
      return
    }

    waiting.delete(id)

    if (error === undefined) {
      request?.resolve(result as never)
    } else {
      request?.reject(new Error(error))
    }
  }

  const ask = <T>(method: string, args: unknown[], onProgress?: (_share: number) => void): Promise<T> => new Promise((resolve, reject) => {
    lastId += 1
    waiting.set(lastId, { resolve, reject, onProgress })
    worker.postMessage({ id: lastId, method, args })
  })

  return {
    isDownloaded: (model) => ask('isDownloaded', [modelUrl(model)]),
    download: (model, onProgress) => ask('download', [modelUrl(model), model.size], onProgress),
    load: (model) => ask('load', [modelUrl(model)]),
    score: (samples, places) => ask('score', [samples, places]),
    close: () => {
      worker.terminate()
      rejectAll('Stopped listening')
    },
  }
}
