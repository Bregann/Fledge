import IconRail from '@/components/layout/IconRail'
import PhoneTabBar from '@/components/layout/PhoneTabBar'
import { useAuth } from '@/context/authContext'
import { NavDestination, activeDestination, isEventPage, navDestinations } from '@/helpers/ui/navigationHelper'
import { useResponsive } from '@/hooks/ui/useResponsive'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeLayoutStyles } from '@/styles/layoutStyles'
import { usePathname, useRouter } from 'expo-router'
import { ReactNode } from 'react'
import { View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

interface AppShellProps {
  children: ReactNode
}

/**
 * The navigation around every signed-in screen: a rail on the desktop, bottom tabs on a phone.
 * `children` (the navigator) keeps the same place in the tree either way, so resizing a browser across the
 * breakpoint never remounts the screens.
 */
export default function AppShell({ children }: AppShellProps) {
  const styles = useThemedStyles(makeLayoutStyles)
  const { user } = useAuth()
  const { isDesktop } = useResponsive()
  const insets = useSafeAreaInsets()
  const pathname = usePathname()
  const router = useRouter()
  const signedIn = user !== null
  const active = activeDestination(pathname)
  // A desktop's rail stays, as there's room for it
  const isEvent = isEventPage(pathname) && !isDesktop

  const navigate = (destination: NavDestination) => {
    router.navigate(navDestinations.find((item) => item.id === destination)!.path)
  }

  return (
    // The sign-in photo runs under the status bar, so only signed-in pages keep clear of it
    <View style={[styles.shell, signedIn && { paddingTop: insets.top }, isEvent && [styles.shellEvent, { paddingBottom: insets.bottom }]]}>
      <View style={styles.shellRow}>
        {signedIn && isDesktop && (
          <IconRail active={active} accountActive={pathname === '/account'} onNavigate={navigate} onOpenAccount={() => router.navigate('/account')} />
        )}
        <View style={styles.content}>{children}</View>
      </View>
      {signedIn && !isDesktop && !isEvent && <PhoneTabBar active={active} bottomInset={insets.bottom} onNavigate={navigate} />}
    </View>
  )
}
