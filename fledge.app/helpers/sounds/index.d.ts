// Metro picks index.native.ts / index.web.ts; this declaration is what TypeScript sees
import { Microphone } from '@/interfaces/Microphone'
import { SoundEngine } from '@/interfaces/SoundEngine'

export declare const createMicrophone: () => Microphone
export declare const createSoundEngine: () => SoundEngine
