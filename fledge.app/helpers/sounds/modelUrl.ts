import { apiBaseUrl } from '@/helpers/api'
import { SoundModelDto } from '@/interfaces/api/sounds/SoundModelDto'

export const modelUrl = ({ version }: SoundModelDto): string => `${apiBaseUrl}/api/Sounds/DownloadSoundModel/${version}`
