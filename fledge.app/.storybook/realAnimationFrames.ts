// react-native-worklets takes any test run for Jest and swaps requestAnimationFrame for a timer, which cancelAnimationFrame
// can't cancel: a map would draw once more after it's gone. These tests run in a browser, so keep the browser's own.
// Import this before anything that loads worklets
const requestFrame = window.requestAnimationFrame.bind(window)

Object.defineProperty(window, 'requestAnimationFrame', {
  configurable: true,
  get: () => requestFrame,
  set: () => {},
})
