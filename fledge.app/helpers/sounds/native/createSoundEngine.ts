import { modelUrl } from '@/helpers/sounds/modelUrl'
import { SoundModelDto } from '@/interfaces/api/sounds/SoundModelDto'
import { SoundEngine } from '@/interfaces/SoundEngine'
import { requireNativeModule } from 'expo'
import { Directory, File, Paths } from 'expo-file-system'

/** Fledge's own, in modules/sound-model */
interface SoundModelModule {
  load: (_uri: string) => Promise<void>
  score: (_samples: Float32Array, _places: number[]) => Promise<number[]>
  close: () => Promise<void>
}

/** In the app's own folder, where Android doesn't clear things out to save space */
const folder = new Directory(Paths.document, 'listening')
const find = ({ version }: SoundModelDto) => new File(folder, `${version}.onnx`)

export const createSoundEngine = (): SoundEngine => {
  const module = requireNativeModule<SoundModelModule>('SoundModel')

  return {
    isDownloaded: async (model) => find(model).exists,
    download: async (model, onProgress) => {
      // Only the newest is any use, and each is big
      if (folder.exists) {
        folder.delete()
      }

      folder.create({ intermediates: true })
      const partial = new File(folder, 'partial')
      await File.downloadFileAsync(modelUrl(model), partial, { onProgress: ({ bytesWritten }) => onProgress(bytesWritten / model.size) })

      if (partial.size !== model.size) {
        partial.delete()
        throw new Error('The model came through incomplete')
      }

      // Under its own name only once it's all there
      await partial.move(find(model))
    },
    load: (model) => module.load(find(model).uri),
    score: (samples, places) => module.score(samples, places),
    close: () => void module.close(),
  }
}
