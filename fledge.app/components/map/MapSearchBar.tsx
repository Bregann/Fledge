import Icon from '@/components/common/Icon'
import IconButton from '@/components/common/IconButton'
import { useTheme } from '@/context/themeContext'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeMapStyles } from '@/styles/mapStyles'
import { ActivityIndicator, Pressable, TextInput, View } from 'react-native'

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
      <View style={styles.searchField}>
        <Icon name="search" size={20} colour={theme.colours.muted} />
        <TextInput
          value={search}
          onChangeText={onSearchChange}
          placeholder="Find a reserve"
          aria-label="Find a reserve by name or county"
          placeholderTextColor={theme.colours.muted}
          selectionColor={theme.colours.link}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          style={styles.searchInput}
        />
        {search !== '' && (
          <Pressable onPress={() => onSearchChange('')} role="button" aria-label="Clear the search" style={styles.searchClear}>
            <Icon name="close" size={18} colour={theme.colours.muted} />
          </Pressable>
        )}
      </View>
      {locating
        ? <View style={styles.floatingButton}><ActivityIndicator color={theme.colours.link} aria-label="Finding where you are" /></View>
        : <IconButton icon="locate" label="Reserves near me" onPress={onLocate} style={styles.floatingButton} />}
      {onOpenAccount && <IconButton icon="person" label="Your account" onPress={onOpenAccount} style={styles.floatingButton} />}
    </View>
  )
}
