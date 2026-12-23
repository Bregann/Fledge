import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeLayoutStyles } from '@/styles/layoutStyles'
import { ReactNode } from 'react'
import { View } from 'react-native'

interface TabSceneProps {
  isFocused: boolean
  children: ReactNode
}

/**
 * One tab's screen. On the web the tabs you've left stay underneath, so this takes them out of reach of the keyboard and
 * screen readers. They keep their size, or the map would have to be drawn again each time
 */
export default function TabScene({ isFocused, children }: TabSceneProps) {
  const styles = useThemedStyles(makeLayoutStyles)

  return <View style={[styles.tabScene, !isFocused && styles.tabSceneHidden]}>{children}</View>
}
