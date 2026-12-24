import { DeleteUserSessionRequest } from '@/interfaces/api/auth/DeleteUserSessionRequest'
import { LoginUserResponse } from '@/interfaces/api/auth/LoginUserResponse'
import { AxiosInstance, InternalAxiosRequestConfig } from 'axios'

/**
 * How a session travels. The web signs in with HttpOnly cookies; the Android app keeps
 * its tokens in secure storage and sends them as a bearer token.
 */
export interface SessionTransport {
  /** Sent as LoginUserRequest.isMobile */
  isMobile: boolean
  addAuth: (_config: InternalAxiosRequestConfig) => Promise<InternalAxiosRequestConfig>
  /** True when the session was refreshed and the request can be retried, false when it was turned down. Rejects on any other answer */
  refresh: (_client: AxiosInstance) => Promise<boolean>
  saveLogin: (_response: LoginUserResponse | null) => Promise<void>
  logoutRequest: () => Promise<DeleteUserSessionRequest>
  clear: () => Promise<void>
}
