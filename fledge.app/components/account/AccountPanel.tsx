import Button from '@/components/common/Button'
import DeleteButton from '@/components/common/DeleteButton'
import SegmentedControl from '@/components/common/SegmentedControl'
import { ThemePreference } from '@/constants/theme'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeAccountStyles } from '@/styles/accountStyles'
import { Text, View } from 'react-native'

interface AccountPanelProps {
  username: string
  /** Trips the server hasn't got yet */
  waitingCount: number
  themePreference: ThemePreference
  signingOut: boolean
  onThemeChange: (_preference: ThemePreference) => void
  /** Only for the admin */
  onAddReserve?: () => void
  onOpenCredits: () => void
  onSignOut: () => void
  onDeleteAccount: () => void
}

const themeOptions: { value: ThemePreference, label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'Same as device' },
]

export default function AccountPanel({ username, waitingCount, themePreference, signingOut, onThemeChange, onAddReserve, onOpenCredits, onSignOut, onDeleteAccount }: AccountPanelProps) {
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
      {onAddReserve !== undefined && <Button label="Add a reserve" icon="plus" onPress={onAddReserve} />}
      <Button label="Credits" onPress={onOpenCredits} />
      {waitingCount > 0 && (
        <Text style={styles.note}>
          {waitingCount === 1 ? 'A change to your trips is' : `${waitingCount} changes to your trips are`} still only on this device. If you sign out, sign in again here to send {waitingCount === 1 ? 'it' : 'them'}.
        </Text>
      )}
      <Button label="Sign out" icon="signOut" onPress={onSignOut} loading={signingOut} />
      <DeleteButton
        label="Delete account"
        question="Delete your account? Your trips, photos and collection go too, on every device. You can't undo it."
        onDelete={onDeleteAccount}
      />
    </View>
  )
}
