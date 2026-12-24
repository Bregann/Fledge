import { authApiClient, isSignedOutError, noAuthApiClient, resetAuthState } from '@/helpers/api/apiClient'
import { throwIfFailed } from '@/helpers/api/apiError'
import { forgetAnswers } from '@/helpers/api/queryPersistence'
import { sessionTransport } from '@/helpers/auth'
import { rememberedUser } from '@/helpers/auth/rememberedUser'
import { sessionEvents } from '@/helpers/auth/sessionEvents'
import { forgetDeviceTrips } from '@/helpers/trips/forgetDeviceTrips'
import { GetCurrentUserDto } from '@/interfaces/api/auth/GetCurrentUserDto'
import { LoginUserRequest } from '@/interfaces/api/auth/LoginUserRequest'
import { LoginUserResponse } from '@/interfaces/api/auth/LoginUserResponse'
import { RegisterUserRequest } from '@/interfaces/api/auth/RegisterUserRequest'
import { useQueryClient } from '@tanstack/react-query'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'

interface AuthContextType {
  user: GetCurrentUserDto | null
  isLoading: boolean
  /** Resolves to an error message to show, or null when signed in */
  login: (_username: string, _password: string) => Promise<string | null>
  /** Creates an account and signs in to it. Resolves the same way as login */
  register: (_username: string, _email: string, _password: string) => Promise<string | null>
  logout: () => Promise<void>
  /** Deletes everything they have, here and on the server. Resolves to an error message to show, or null when it's gone */
  deleteAccount: () => Promise<string | null>
}

interface AuthProviderProps {
  children: React.ReactNode
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

/** The signed-in user, or null if the server says there isn't one. With no proper answer, whoever was signed in last */
const fetchCurrentUser = async (): Promise<GetCurrentUserDto | null> => {
  try {
    const response = await authApiClient.get<GetCurrentUserDto>('/api/Auth/GetCurrentUser', { isQuiet: true })
    throwIfFailed(response)
    return response.data
  } catch (error) {
    return isSignedOutError(error) ? null : rememberedUser.get()
  }
}

export function AuthProvider({ children }: AuthProviderProps) {
  const queryClient = useQueryClient()
  const [user, setUser] = useState<GetCurrentUserDto | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Goes up when they sign in or out, so an answer about the session before isn't used
  const session = useRef(0)

  const changeUser = useCallback(async (next: GetCurrentUserDto | null) => {
    session.current += 1
    setUser(next)
    await rememberedUser.set(next)
  }, [])

  // Restore the session (cookie or stored tokens) once on start. Whoever was signed in last sees the app straight away, and the
  // server is asked behind it: on a weak signal, that can take a while
  useEffect(() => {
    const restore = async () => {
      const startedAs = session.current
      const remembered = await rememberedUser.get()

      if (remembered !== null && startedAs === session.current) {
        setUser(remembered)
        setIsLoading(false)
      }

      const currentUser = await fetchCurrentUser()

      if (startedAs === session.current) {
        await changeUser(currentUser)
      }

      setIsLoading(false)
    }

    void restore()
  }, [changeUser])

  // The API client signals here when a session is turned down, so every screen drops back to sign in
  useEffect(() => sessionEvents.onExpired(() => {
    void changeUser(null)
    void forgetAnswers(queryClient)
  }), [changeUser, queryClient])

  const value = useMemo<AuthContextType>(() => {
    // Signing in and creating an account answer the same way: a session, or a reason there isn't one
    const startSession = async (url: string, request: LoginUserRequest | RegisterUserRequest): Promise<string | null> => {
      try {
        const response = await noAuthApiClient.post<LoginUserResponse | { detail?: string }>(url, request)

        if (response.status === 429) {
          return 'Too many attempts. Wait a few minutes and try again'
        }

        if (response.status !== 200) {
          return (response.data as { detail?: string })?.detail ?? "That didn't work. Check what you typed and try again"
        }

        await sessionTransport.saveLogin(sessionTransport.isMobile ? response.data as LoginUserResponse : null)
        resetAuthState()

        const currentUser = await fetchCurrentUser()

        if (currentUser === null) {
          return 'Signed in, but your account could not be loaded. Try again'
        }

        await changeUser(currentUser)
        return null
      } catch {
        return "Can't reach Fledge. Check your connection and try again"
      }
    }

    const endSession = async () => {
      await sessionTransport.clear()
      await changeUser(null)
      await forgetAnswers(queryClient)
    }

    return {
      user,
      isLoading,
      login: (username, password) => startSession('/api/Auth/LoginUser', {
        username: username.trim(), password, isMobile: sessionTransport.isMobile,
      }),
      register: (username, email, password) => startSession('/api/Auth/RegisterUser', {
        username: username.trim(), email: email.trim(), password, isMobile: sessionTransport.isMobile,
      }),
      logout: async () => {
        try {
          await noAuthApiClient.post('/api/Auth/DeleteUserSession', await sessionTransport.logoutRequest())
        } catch {
          // Signing out locally still matters if the server can't be reached
        }

        await endSession()
      },
      deleteAccount: async () => {
        try {
          throwIfFailed(await authApiClient.delete('/api/Auth/DeleteAccount', { isQuiet: true }))
        } catch {
          return "Your account couldn't be deleted. Check your connection and try again"
        }

        await endSession()

        if (user !== null) {
          await forgetDeviceTrips(user.username).catch(() => {})
        }

        return null
      },
    }
  }, [user, isLoading, changeUser, queryClient])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }

  return context
}
