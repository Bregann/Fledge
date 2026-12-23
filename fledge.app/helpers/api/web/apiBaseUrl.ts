/**
 * The API has its own address, apart from the web app's, and allows the web app's origin with cookies (the WebAppUrl
 * setting). It's baked in at build time from EXPO_PUBLIC_API_URL (see Dockerfile.web). The Expo dev server talks to
 * the local API.
 */
export const apiBaseUrl: string = __DEV__ ? 'http://localhost:5080' : process.env.EXPO_PUBLIC_API_URL ?? ''
