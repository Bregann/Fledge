const { getDefaultConfig } = require('expo/metro-config');
const { copyFileSync } = require('node:fs');
const { join } = require('node:path');

const config = getDefaultConfig(__dirname);

// The listening model's runtime for browsers. Metro can't bundle it, so public/sound-engine/worker.js loads it as it is
const runtime = join(__dirname, 'node_modules/onnxruntime-web/dist');
copyFileSync(join(runtime, 'ort.wasm.min.mjs'), join(__dirname, 'public/sound-engine/runtime.js'));
copyFileSync(join(runtime, 'ort-wasm-simd-threaded.mjs'), join(__dirname, 'public/sound-engine/runtime-wasm.js'));
copyFileSync(join(runtime, 'ort-wasm-simd-threaded.wasm'), join(__dirname, 'public/sound-engine/runtime.wasm'));

module.exports = config;
