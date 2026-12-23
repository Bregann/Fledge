import RailButton from '@/components/layout/RailButton'
import { NavDestination, navDestinations } from '@/helpers/ui/navigationHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeLayoutStyles } from '@/styles/layoutStyles'
import { View } from 'react-native'

interface IconRailProps {
  active: NavDestination | null
  accountActive: boolean
  onNavigate: (_destination: NavDestination) => void
  onOpenAccount: () => void
}

/** The desktop's left-hand navigation */
export default function IconRail({ active, accountActive, onNavigate, onOpenAccount }: IconRailProps) {
  const styles = useThemedStyles(makeLayoutStyles)

  return (
    <View style={styles.rail} role="navigation" aria-label="Main">
      {navDestinations.map((item) => (
        <RailButton key={item.id} icon={item.icon} label={item.label} active={active === item.id} onPress={() => onNavigate(item.id)} />
      ))}
      <View style={styles.railSpacer} />
      <RailButton icon="person" label="Account" active={accountActive} onPress={onOpenAccount} />
    </View>
  )
}
