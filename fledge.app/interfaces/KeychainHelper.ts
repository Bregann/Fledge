/** Token storage: expo-secure-store on Android, nothing on the web (HttpOnly cookies) */
export interface KeychainHelper {
  getAccessToken: () => Promise<string | null>
  getRefreshToken: () => Promise<string | null>
  setTokens: (_accessToken: string, _refreshToken: string) => Promise<void>
  deleteTokens: () => Promise<void>
}
