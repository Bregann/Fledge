import { SAMPLE_RATE } from '@/helpers/sounds/soundWindows'
import { Microphone } from '@/interfaces/Microphone'
import { AudioModule, requestRecordingPermissionsAsync } from 'expo-audio'

export const createMicrophone = (): Microphone => {
  const stream = new AudioModule.AudioStream({ sampleRate: SAMPLE_RATE, channels: 1, encoding: 'float32' })
  let subscription: { remove: () => void } | null = null

  const stop = () => {
    subscription?.remove()
    subscription = null
    stream.stop()
  }

  return {
    start: async (onSound) => {
      stop()
      const { granted } = await requestRecordingPermissionsAsync()

      if (!granted) {
        return false
      }

      // Phones that can't record at the rate asked for use another
      subscription = stream.addListener('audioStreamBuffer', ({ data, sampleRate }) => onSound(new Float32Array(data), sampleRate))
      await stream.start()

      return true
    },
    stop,
  }
}
