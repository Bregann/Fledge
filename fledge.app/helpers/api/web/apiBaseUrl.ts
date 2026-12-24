declare global {
  interface Window {
    /** Set by /config.js, which the web container makes from its API_BASE_URL (see docker/web) */
    fledgeConfig?: { apiBaseUrl: string }
  }
}

/**
 * The API has its own address, apart from the web app's, and allows the web app's origin with cookies (the WebAppUrl
 * setting). The Expo dev server talks to the local API.
 */
export const apiBaseUrl: string = __DEV__ ? 'http://localhost:5080' : window.fledgeConfig?.apiBaseUrl ?? ''
