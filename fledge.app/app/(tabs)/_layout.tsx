import TabScene from '@/components/layout/TabScene'
import { useTheme } from '@/context/themeContext'
import { Tabs, useIsFocused } from 'expo-router'
import { ReactNode } from 'react'

/**
 * Map, Trip, Identify, Listen and Collection keep their own state while you switch between them. The visible navigation (desktop rail or
 * phone tab bar) is drawn by AppShell, because it also shows on pages opened from these, so the navigator's own tab bar
 * is hidden.
 */
export default function TabsLayout() {
  const { theme } = useTheme()

  return (
    <Tabs
      tabBar={() => null}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: theme.colours.background } }}
      screenLayout={({ children }) => <Tab>{children}</Tab>}
    >
      <Tabs.Screen name="index" options={{ title: 'Map' }} />
      <Tabs.Screen name="trip" options={{ title: 'Trip' }} />
      <Tabs.Screen name="identify" options={{ title: 'What did you see?' }} />
      <Tabs.Screen name="listen" options={{ title: 'Listen' }} />
      <Tabs.Screen name="collection" options={{ title: 'Collection' }} />
    </Tabs>
  )
}

interface TabProps {
  children: ReactNode
}

function Tab({ children }: TabProps) {
  return <TabScene isFocused={useIsFocused()}>{children}</TabScene>
}
