/**
 * The web container passes /api on to the API (see docker/web), so the app calls its own address. The Expo dev server
 * talks to the local API instead.
 */
export const apiBaseUrl: string = __DEV__ ? 'http://localhost:5080' : ''
