import { IconName } from '@/components/common/Icon'

export type NavDestination = 'map' | 'trip' | 'collection'

export const navDestinations: { id: NavDestination, label: string, icon: IconName, path: '/' | '/trip' | '/collection' }[] = [
  { id: 'map', label: 'Map', icon: 'map', path: '/' },
  { id: 'trip', label: 'Trip', icon: 'trip', path: '/trip' },
  { id: 'collection', label: 'Collection', icon: 'collection', path: '/collection' },
]

/** Which navigation button to highlight for the current route, if any */
export const activeDestination = (pathname: string): NavDestination | null =>
  navDestinations.find((item) => item.path === '/' ? pathname === '/' : pathname.startsWith(item.path))?.id ?? null
