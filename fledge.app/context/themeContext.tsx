import { Theme, ThemePreference, defaultThemePreference, themes } from '@/constants/theme'
import { preferenceStorage } from '@/helpers/storage'
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useColorScheme } from 'react-native'

const THEME_KEY = 'fledge_theme'

export interface ThemeContextType {
  theme: Theme
  preference: ThemePreference
  isLoaded: boolean
  setPreference: (_preference: ThemePreference) => void
}

interface ThemeProviderProps {
  children: React.ReactNode
}

/** Exported for Storybook, which provides a fixed theme from its toolbar. The app uses ThemeProvider */
export const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

const isThemePreference = (value: string | null): value is ThemePreference => value === 'system' || (value !== null && value in themes)

export function ThemeProvider({ children }: ThemeProviderProps) {
  const systemScheme = useColorScheme()
  const [preference, setPreferenceState] = useState<ThemePreference>(defaultThemePreference)
  const [isLoaded, setIsLoaded] = useState(false)

  // Load the device's saved preference once
  useEffect(() => {
    preferenceStorage.getItem(THEME_KEY).then((stored) => {
      if (isThemePreference(stored)) {
        setPreferenceState(stored)
      }

      setIsLoaded(true)
    })
  }, [])

  const systemTheme = systemScheme === 'dark' ? 'dark' : 'light'

  const value = useMemo<ThemeContextType>(() => ({
    theme: themes[preference === 'system' ? systemTheme : preference],
    preference,
    isLoaded,
    setPreference: (chosen) => {
      setPreferenceState(chosen)
      void preferenceStorage.setItem(THEME_KEY, chosen)
    },
  }), [preference, systemTheme, isLoaded])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext)

  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider')
  }

  return context
}
