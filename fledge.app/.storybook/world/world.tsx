import type { GetCurrentUserDto } from '@/interfaces/api/auth/GetCurrentUserDto'
import { createContext, useContext } from 'react'
import { fn } from 'storybook/test'

/**
 * Everything outside a component that Storybook stands in for: the signed-in user and the current route. The app's
 * contexts and hooks are swapped for the modules in .storybook/mocks (see main.ts), which read this. A story changes it
 * with `parameters: { world: { ... } }`.
 */
export interface StoryWorld {
  user: GetCurrentUserDto | null
  route: { pathname: string, params: Record<string, string> }
}

export type StoryWorldOverrides = { user?: GetCurrentUserDto | null, route?: Partial<StoryWorld['route']> }

export const defaultWorld: StoryWorld = {
  user: { username: 'wren', isAdmin: true },
  route: { pathname: '/', params: {} },
}

export const mergeWorld = (overrides: StoryWorldOverrides = {}): StoryWorld => ({
  user: overrides.user === undefined ? defaultWorld.user : overrides.user,
  route: { ...defaultWorld.route, ...overrides.route },
})

/**
 * The actions the mocks hand out, as spies, so a story's play steps can check what a press did
 * (e.g. `expect(worldActions.router.push).toHaveBeenCalled()`). Cleared before every story
 */
export const worldActions = {
  auth: {
    login: fn(async () => null).mockName('auth.login'),
    register: fn(async () => null).mockName('auth.register'),
    logout: fn(async () => {}).mockName('auth.logout'),
    deleteAccount: fn(async () => null).mockName('auth.deleteAccount'),
  },
  router: {
    push: fn().mockName('router.push'),
    replace: fn().mockName('router.replace'),
    navigate: fn().mockName('router.navigate'),
    back: fn().mockName('router.back'),
    canGoBack: fn(() => true).mockName('router.canGoBack'),
  },
}

export const clearWorldActions = () => {
  Object.values(worldActions).flatMap((group) => Object.values(group)).forEach((spy) => spy.mockClear())
}

const WorldContext = createContext<StoryWorld>(defaultWorld)

interface WorldProviderProps {
  world: StoryWorld
  children: React.ReactNode
}

export function WorldProvider({ world, children }: WorldProviderProps) {
  return <WorldContext.Provider value={world}>{children}</WorldContext.Provider>
}

export const useWorld = () => useContext(WorldContext)
