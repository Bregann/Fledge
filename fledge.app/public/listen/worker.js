// Runs the listening model away from the page, so the page never stutters while it works. metro.config.js puts the runtime's
// files beside this one. Messages in: { id, method, args }. Out: { id, result }, { id, error } or { id, progress }
import * as ort from './runtime.js'

ort.env.wasm.wasmPaths = { mjs: new URL('./runtime-wasm.js', import.meta.url).href, wasm: new URL('./runtime.wasm', import.meta.url).href }
// More would need headers that stop the page showing pictures from other places
ort.env.wasm.numThreads = 1

const CACHE = 'fledge-listening'

let session = null

/** The model's address has its version in it, so an older one is a different address */
const find = async (url) => (await caches.open(CACHE)).match(url)

const methods = {
  isDownloaded: async (_id, url) => await find(url) !== undefined,

  download: async (id, url, size) => {
    const response = await fetch(url)

    if (!response.ok) {
      throw new Error(`The model's address answered ${response.status}`)
    }

    const parts = []
    let received = 0

    for (const reader = response.body.getReader(); ;) {
      const { done, value } = await reader.read()

      if (done) {
        break
      }

      parts.push(value)
      received += value.length
      postMessage({ id, progress: received / size })
    }

    if (received !== size) {
      throw new Error('The model came through incomplete')
    }

    // Only the newest is any use, and each is big
    await caches.delete(CACHE)
    await (await caches.open(CACHE)).put(url, new Response(new Blob(parts)))
  },

  load: async (_id, url) => {
    const saved = await find(url)
    session = await ort.InferenceSession.create(await saved.arrayBuffer(), { executionProviders: ['wasm'] })
  },

  /** A score from 0 to 1 for each of the classes asked for */
  score: async (_id, samples, classes) => {
    const { predictions } = await session.run({ input: new ort.Tensor('float32', samples, [1, samples.length]) }, ['predictions'])
    return classes.map((index) => predictions.data[index])
  },
}

onmessage = async ({ data: { id, method, args } }) => {
  try {
    postMessage({ id, result: await methods[method](id, ...args) })
  } catch (error) {
    postMessage({ id, error: String(error) })
  }
}
