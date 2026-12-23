import Icon from '@/components/common/Icon'
import { useTheme } from '@/context/themeContext'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeCommonStyles } from '@/styles/commonStyles'
import { Pressable, TextInput, View } from 'react-native'

interface SearchFieldProps {
  value: string
  onChange: (_search: string) => void
  placeholder: string
  /** What it searches, for screen readers */
  label: string
}

export default function SearchField({ value, onChange, placeholder, label }: SearchFieldProps) {
  const styles = useThemedStyles(makeCommonStyles)
  const { theme } = useTheme()

  return (
    <View style={styles.searchField}>
      <Icon name="search" size={20} colour={theme.colours.muted} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        aria-label={label}
        placeholderTextColor={theme.colours.muted}
        selectionColor={theme.colours.link}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        style={styles.searchInput}
      />
      {value !== '' && (
        <Pressable onPress={() => onChange('')} role="button" aria-label="Clear the search" style={styles.searchClear}>
          <Icon name="close" size={18} colour={theme.colours.muted} />
        </Pressable>
      )}
    </View>
  )
}
