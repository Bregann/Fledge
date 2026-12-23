import { ThemeName, themes } from '@/constants/theme'
import { ThemeContext, ThemeContextType } from '@/context/themeContext'
import { FamiljenGrotesk_700Bold } from '@expo-google-fonts/familjen-grotesk'
import { Figtree_400Regular, Figtree_500Medium, Figtree_600SemiBold, Figtree_700Bold } from '@expo-google-fonts/figtree'
import { useFonts } from 'expo-font'
import { useMemo } from 'react'
import { View, useWindowDimensions } from 'react-native'

interface StoryThemeProps {
  themeName: ThemeName
  children: React.ReactNode
}

/** A fixed theme from Storybook's toolbar instead of the device's saved one, on the theme's own background */
export default function StoryTheme({ themeName, children }: StoryThemeProps) {
  useFonts({ FamiljenGrotesk_700Bold, Figtree_400Regular, Figtree_500Medium, Figtree_600SemiBold, Figtree_700Bold })

  const { height } = useWindowDimensions()

  const value = useMemo<ThemeContextType>(() => ({
    theme: themes[themeName],
    preference: themeName,
    isLoaded: true,
    setPreference: () => {},
  }), [themeName])

  return (
    <ThemeContext.Provider value={value}>
      {/* At least the window's height: the test runner's container is only as tall as its content */}
      <View style={{ flex: 1, minHeight: height, padding: 24, backgroundColor: value.theme.colours.background }}>{children}</View>
    </ThemeContext.Provider>
  )
}
