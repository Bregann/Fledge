// Passes on what the microphone hears, about 20 times a second. It runs on the browser's own sound thread
const SIZE = 2048

class Microphone extends AudioWorkletProcessor {
  samples = new Float32Array(SIZE)
  count = 0

  process([[channel]]) {
    if (channel) {
      this.samples.set(channel, this.count)
      this.count += channel.length
    }

    if (this.count >= SIZE) {
      this.port.postMessage(this.samples)
      this.count = 0
    }

    return true
  }
}

registerProcessor('microphone', Microphone)
