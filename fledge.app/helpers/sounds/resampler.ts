/** How far each side of a sample to look, in samples of whichever rate is lower */
const REACH = 8
/** Steps per sample in the table of weights */
const DETAIL = 256

const sinc = (x: number): number => x === 0 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x)

/**
 * Changes the rate of a sound that arrives in pieces. It takes out anything too high for the new rate, which would otherwise come
 * back as notes that were never there
 */
export const createResampler = (from: number, to: number): (_samples: Float32Array) => Float32Array => {
  if (from === to) {
    return (samples) => samples
  }

  const step = from / to
  const cutoff = Math.min(1, to / from)
  const reach = Math.ceil(REACH / cutoff)
  const weights = Float32Array.from({ length: reach * DETAIL + 1 }, (_, index) => {
    const distance = index / DETAIL
    return cutoff * sinc(distance * cutoff) * (0.5 + 0.5 * Math.cos(Math.PI * distance / reach))
  })

  // The end of the last piece, which the start of the next one needs
  let kept = new Float32Array(reach)
  let position = reach

  return (samples) => {
    const all = new Float32Array(kept.length + samples.length)
    all.set(kept)
    all.set(samples, kept.length)

    const count = Math.max(0, Math.ceil((all.length - reach - position) / step))
    const result = new Float32Array(count)

    for (let index = 0; index < count; index++) {
      const centre = position + index * step
      let total = 0

      for (let near = Math.ceil(centre - reach); near <= centre + reach && near < all.length; near++) {
        total += near < 0 ? 0 : all[near] * weights[Math.round(Math.abs(near - centre) * DETAIL)]
      }

      result[index] = total
    }

    const next = position + count * step
    const start = Math.max(0, Math.floor(next) - reach)
    kept = all.slice(start)
    position = next - start

    return result
  }
}
