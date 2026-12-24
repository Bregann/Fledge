import { throwIfFailed } from '@/helpers/api/apiError'
import { SessionTransport } from '@/interfaces/SessionTransport'
import { keychainHelper } from '@/helpers/auth/native/keychainHelper'
import { DeleteUserSessionRequest } from '@/interfaces/api/auth/DeleteUserSessionRequest'
import { LoginUserResponse } from '@/interfaces/api/auth/LoginUserResponse'
import { RefreshTokenRequest } from '@/interfaces/api/auth/RefreshTokenRequest'
import { AxiosInstance, InternalAxiosRequestConfig } from 'axios'

export const sessionTransport: SessionTransport = {
  isMobile: true,
  addAuth: async (config: InternalAxiosRequestConfig) => {
    const accessToken = await keychainHelper.getAccessToken()

    if (accessToken !== null) {
      config.headers['Authorization'] = `Bearer ${accessToken}`
    }

    return config
  },
  refresh: async (client: AxiosInstance): Promise<boolean> => {
    const refreshToken = await keychainHelper.getRefreshToken()

    if (refreshToken === null) {
      return false
    }

    const request: RefreshTokenRequest = { refreshToken }
    const response = await client.post<LoginUserResponse>('/api/Auth/RefreshAppToken', request)

    if (response.status === 401) {
      return false
    }

    throwIfFailed(response)

    // A Wi-Fi sign-in page can answer in the API's place, so check for real tokens before saving them
    if (!response.data?.accessToken || !response.data?.refreshToken) {
      throw new Error('That answer had no tokens in it')
    }

    await keychainHelper.setTokens(response.data.accessToken, response.data.refreshToken)
    return true
  },
  saveLogin: async (response: LoginUserResponse | null): Promise<void> => {
    if (response !== null) {
      await keychainHelper.setTokens(response.accessToken, response.refreshToken)
    }
  },
  logoutRequest: async (): Promise<DeleteUserSessionRequest> => ({ refreshToken: await keychainHelper.getRefreshToken() }),
  clear: () => keychainHelper.deleteTokens(),
}
