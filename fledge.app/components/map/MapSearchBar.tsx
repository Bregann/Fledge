import IconButton from '@/components/common/IconButton'
import SearchField from '@/components/common/SearchField'
import { useTheme } from '@/context/themeContext'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeMapStyles } from '@/styles/mapStyles'
import { ActivityIndicator, View } from 'react-native'

interface MapSearchBarProps {
  search: string
  locating: boolean
  onSearchChange: (_search: string) => void
  onLocate: () => void
  /** Phones have no rail, so the account button is here */
  onOpenAccount?: () => void
}

export default function MapSearchBar({ search, locating, onSearchChange, onLocate, onOpenAccount }: MapSearchBarProps) {
  const styles = useThemedStyles(makeMapStyles)
  const { theme } = useTheme()

  return (
    <View style={styles.searchBar}>
      <SearchField value={search} onChange={onSearchChange} placeholder="Find a reserve" label="Find a reserve by name or county" />
      {locating
        ? <View style={styles.floatingButton}><ActivityIndicator color={theme.colours.link} aria-label="Finding where you are" /></View>
        : <IconButton icon="locate" label="Reserves near me" onPress={onLocate} style={styles.floatingButton} />}
      {onOpenAccount && <IconButton icon="person" label="Your account" onPress={onOpenAccount} style={styles.floatingButton} />}
    </View>
  )
}
