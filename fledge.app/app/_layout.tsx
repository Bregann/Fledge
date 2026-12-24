// Per-weight imports so only these TTFs end up in the bundle
import { FamiljenGrotesk_700Bold } from '@expo-google-fonts/familjen-grotesk/700Bold'
import { Figtree_400Regular } from '@expo-google-fonts/figtree/400Regular'
import { Figtree_500Medium } from '@expo-google-fonts/figtree/500Medium'
import { Figtree_600SemiBold } from '@expo-google-fonts/figtree/600SemiBold'
import { Figtree_700Bold } from '@expo-google-fonts/figtree/700Bold'
import { QueryClient } from '@tanstack/react-query'
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client'
import { useFonts } from 'expo-font'
import { Stack, usePathname } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useEffect } from 'react'
import { GestureHandlerRootView } from 'react-native-gesture-handler'

import ToastHost from '@/components/common/ToastHost'
import AppShell from '@/components/layout/AppShell'
import { AuthProvider, useAuth } from '@/context/authContext'
import { ThemeProvider, useTheme } from '@/context/themeContext'
import { TripProvider } from '@/context/tripContext'
import { isUnreachableError } from '@/helpers/api/apiClient'
import { queryPersistence } from '@/helpers/api/queryPersistence'
import { isEventPage } from '@/helpers/ui/navigationHelper'
import { useResponsive } from '@/hooks/ui/useResponsive'

export { ErrorBoundary } from 'expo-router'

SplashScreen.preventAutoHideAsync()

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      // No answer from the server isn't tried again, so the page says so straight away
      retry: (failureCount, error) => failureCount < 1 && !isUnreachableError(error),
      refetchOnWindowFocus: false,
      // Kept on the device too (see queryPersistence), so there's no hurry to forget anything
      gcTime: Infinity,
      // Ask even when the browser says it's offline: a failure can be shown and retried, but a paused query only spins
      networkMode: 'always',
      refetchOnReconnect: true,
    },
  },
})

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PersistQueryClientProvider client={queryClient} persistOptions={queryPersistence}>
        <ThemeProvider>
          <AuthProvider>
            <TripProvider>
              <RootNavigator />
            </TripProvider>
          </AuthProvider>
        </ThemeProvider>
      </PersistQueryClientProvider>
    </GestureHandlerRootView>
  )
}

function RootNavigator() {
  const { theme, isLoaded } = useTheme()
  const { user, isLoading } = useAuth()
  const { isDesktop } = useResponsive()
  const pathname = usePathname()
  const [fontsLoaded, fontError] = useFonts({
    FamiljenGrotesk_700Bold,
    Figtree_400Regular,
    Figtree_500Medium,
    Figtree_600SemiBold,
    Figtree_700Bold,
  })

  // Fall back to system fonts rather than hang on the splash screen if a font fails
  const ready = isLoaded && !isLoading && (fontsLoaded || fontError !== null)
  const signedIn = user !== null

  useEffect(() => {
    if (ready) {
      SplashScreen.hideAsync()
    }
  }, [ready])

  if (!ready) {
    return null
  }

  return (
    <>
      <AppShell>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: theme.colours.background },
            animation: isDesktop ? 'none' : 'default',
          }}
        >
          <Stack.Protected guard={signedIn}>
            <Stack.Screen name="(tabs)" options={{ title: 'Fledge' }} />
            <Stack.Screen name="(stack)/reserve/[id]" options={{ title: 'Reserve' }} />
            <Stack.Screen name="(stack)/reserve/new" options={{ title: 'Add a reserve' }} />
            <Stack.Screen name="(stack)/reserve/edit" options={{ title: 'Edit reserve' }} />
            <Stack.Screen name="(stack)/bird/[code]" options={{ title: 'Bird' }} />
            <Stack.Screen name="(stack)/trip/[id]" options={{ title: 'Trip' }} />
            <Stack.Screen name="(stack)/identify/[reserve]" options={{ title: 'What did you see?' }} />
            <Stack.Screen name="(stack)/listen/[reserve]" options={{ title: 'Listen' }} />
            <Stack.Screen name="(stack)/compare" options={{ title: 'Compare birds' }} />
            <Stack.Screen name="(stack)/found" options={{ title: 'New bird' }} />
            <Stack.Screen name="(stack)/set/[code]" options={{ title: 'Seasonal set' }} />
            <Stack.Screen name="(stack)/photo/new" options={{ title: 'Add a photo' }} />
            <Stack.Screen name="(stack)/photo/which" options={{ title: 'Which bird is this?' }} />
            <Stack.Screen name="(stack)/photo/[id]" options={{ title: 'Photo' }} />
            <Stack.Screen name="(stack)/account" options={{ title: 'Account' }} />
            <Stack.Screen name="(stack)/credits" options={{ title: 'Credits' }} />
          </Stack.Protected>
          <Stack.Protected guard={!signedIn}>
            <Stack.Screen name="(auth)/login" options={{ title: 'Sign in to Fledge' }} />
          </Stack.Protected>
        </Stack>
      </AppShell>
      <ToastHost />
      <StatusBar style={theme.name === 'dark' || isEventPage(pathname) ? 'light' : 'dark'} />
    </>
  )
}
