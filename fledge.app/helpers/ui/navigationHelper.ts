import { IconName } from '@/components/common/Icon'

export type NavDestination = 'map' | 'trip' | 'collection'

export const navDestinations: { id: NavDestination, label: string, icon: IconName, path: '/' | '/trip' | '/collection' }[] = [
  { id: 'map', label: 'Map', icon: 'map', path: '/' },
  { id: 'trip', label: 'Trip', icon: 'trip', path: '/trip' },
  { id: 'collection', label: 'Collection', icon: 'collection', path: '/collection' },
]

/** The pages that belong to a tab without being on it: reserves and their birds are found on the map, and trips have the rest */
const pagesOf: Partial<Record<NavDestination, RegExp>> = {
  map: /^\/(reserve|bird)\//,
  trip: /^\/(identify|compare|found|listen|photo\/which)$/,
  collection: /^\/set\//,
}

/** The full blue page for a new bird, which has a phone's screen to itself */
export const isEventPage = (pathname: string): boolean => pathname === '/found'

/** Which navigation button to highlight for the current route, if any */
export const activeDestination = (pathname: string): NavDestination | null => navDestinations
  .find(({ id, path }) => pagesOf[id]?.test(pathname) || (path === '/' ? pathname === '/' : pathname.startsWith(path)))?.id ?? null
