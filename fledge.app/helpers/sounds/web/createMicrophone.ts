import { Microphone } from '@/interfaces/Microphone'

/** What browsers do to make calls clearer takes birdsong out as noise */
const RAW_SOUND: MediaTrackConstraints = { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 }

export const createMicrophone = (): Microphone => {
  let stream: MediaStream | null = null
  let context: AudioContext | null = null

  const stop = () => {
    stream?.getTracks().forEach((track) => track.stop())
    void context?.close()
    stream = null
    context = null
  }

  return {
    start: async (onSound) => {
      stop()

      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: RAW_SOUND })
      } catch (error) {
        if (error instanceof DOMException && error.name === 'NotAllowedError') {
          return false
        }

        throw error
      }

      context = new AudioContext()
      await context.audioWorklet.addModule('/sound-engine/microphone.js')
      const listener = new AudioWorkletNode(context, 'microphone', { numberOfOutputs: 0 })
      const { sampleRate } = context
      listener.port.onmessage = ({ data }: MessageEvent<Float32Array>) => onSound(data, sampleRate)
      context.createMediaStreamSource(stream).connect(listener)
      await context.resume()

      return true
    },
    stop,
  }
}
