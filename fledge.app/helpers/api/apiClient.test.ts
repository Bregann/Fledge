import { authApiClient, isSignedOutError, noAuthApiClient, resetAuthState } from '@/helpers/api/apiClient'
import { sessionTransport } from '@/helpers/auth'
import { sessionEvents } from '@/helpers/auth/sessionEvents'
import { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/helpers/api', () => ({ apiBaseUrl: 'https://api.test' }))
vi.mock('@/helpers/ui/notificationHelper', () => ({ notificationHelper: { error: vi.fn() } }))

/** Answers as a server would. A status of 0 is no answer at all */
const answer = (status: () => number) => async (config: InternalAxiosRequestConfig): Promise<AxiosResponse> => {
  const response = { status: status(), data: {}, statusText: '', headers: {}, config }

  if (response.status === 0) {
    throw new AxiosError('No signal', 'ERR_NETWORK', config)
  }

  if (!config.validateStatus?.(response.status)) {
    throw new AxiosError('Failed', 'ERR_BAD_RESPONSE', config, undefined, response)
  }

  return response
}

const onExpired = vi.fn()
sessionEvents.onExpired(onExpired)

describe('a request with an old access token', () => {
  let refreshStatus = 200
  let isRefreshed = false

  beforeEach(() => {
    vi.clearAllMocks()
    resetAuthState()
    isRefreshed = false
    authApiClient.defaults.adapter = answer(() => isRefreshed ? 200 : 401)
    noAuthApiClient.defaults.adapter = answer(() => {
      isRefreshed = refreshStatus === 200
      return refreshStatus
    })
  })

  it('gets a new one and tries again', async () => {
    refreshStatus = 200
    await expect(authApiClient.get('/x')).resolves.toMatchObject({ status: 200 })
    expect(onExpired).not.toHaveBeenCalled()
  })

  it('signs out when the session is turned down', async () => {
    refreshStatus = 401
    const error = await authApiClient.get('/x').catch((reason: unknown) => reason)
    expect(isSignedOutError(error)).toBe(true)
    expect(onExpired).toHaveBeenCalledOnce()
  })

  it.each([0, 429, 500, 503])('stays signed in when refreshing gets %i, and can refresh later', async (status) => {
    refreshStatus = status
    const clear = vi.spyOn(sessionTransport, 'clear')
    const error = await authApiClient.get('/x').catch((reason: unknown) => reason)
    expect(isSignedOutError(error)).toBe(false)
    expect(onExpired).not.toHaveBeenCalled()
    expect(clear).not.toHaveBeenCalled()

    refreshStatus = 200
    await expect(authApiClient.get('/x')).resolves.toMatchObject({ status: 200 })
  })
})
