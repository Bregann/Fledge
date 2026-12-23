/** Maps need it. Old browsers don't have it, and it's off where hardware graphics are turned off */
export const hasWebGl = (): boolean => document.createElement('canvas').getContext('webgl2') !== null
