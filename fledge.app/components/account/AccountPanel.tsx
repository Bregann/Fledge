import Button from '@/components/common/Button'
import SegmentedControl from '@/components/common/SegmentedControl'
import { ThemePreference } from '@/constants/theme'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeAccountStyles } from '@/styles/accountStyles'
import { Text, View } from 'react-native'

interface AccountPanelProps {
  username: string
  themePreference: ThemePreference
  signingOut: boolean
  onThemeChange: (_preference: ThemePreference) => void
  onOpenCredits: () => void
  onSignOut: () => void
}

const themeOptions: { value: ThemePreference, label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'Same as device' },
]

export default function AccountPanel({ username, themePreference, signingOut, onThemeChange, onOpenCredits, onSignOut }: AccountPanelProps) {
  const styles = useThemedStyles(makeAccountStyles)

  return (
    <View style={styles.panel}>
      <View style={styles.section}>
        <Text style={styles.label}>Signed in as</Text>
        <Text style={styles.username}>{username}</Text>
      </View>
      <View style={styles.section}>
        <Text style={styles.label}>Theme</Text>
        <SegmentedControl label="Theme" options={themeOptions} value={themePreference} onChange={onThemeChange} />
      </View>
      <Button label="Credits" onPress={onOpenCredits} />
      <Button label="Sign out" icon="signOut" onPress={onSignOut} loading={signingOut} />
    </View>
  )
}
