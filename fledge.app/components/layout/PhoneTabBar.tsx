import Icon from '@/components/common/Icon'
import { useTheme } from '@/context/themeContext'
import { NavDestination, navDestinations } from '@/helpers/ui/navigationHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeLayoutStyles } from '@/styles/layoutStyles'
import { Pressable, Text, View } from 'react-native'

interface PhoneTabBarProps {
  active: NavDestination | null
  bottomInset: number
  onNavigate: (_destination: NavDestination) => void
}

export default function PhoneTabBar({ active, bottomInset, onNavigate }: PhoneTabBarProps) {
  const styles = useThemedStyles(makeLayoutStyles)
  const { theme } = useTheme()

  return (
    <View style={[styles.tabBar, { paddingBottom: bottomInset }]} role="tablist">
      {navDestinations.map((item) => {
        const isActive = active === item.id

        return (
          <Pressable key={item.id} style={styles.tab} onPress={() => onNavigate(item.id)} role="tab" aria-selected={isActive}>
            <Icon name={item.icon} colour={isActive ? theme.colours.link : theme.colours.muted} />
            <Text style={[styles.navLabel, isActive && styles.navLabelActive]}>{item.label}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}
