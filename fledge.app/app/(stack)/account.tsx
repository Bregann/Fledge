import AccountPanel from '@/components/account/AccountPanel'
import Page from '@/components/layout/Page'
import { useAuth } from '@/context/authContext'
import { useTheme } from '@/context/themeContext'
import { useTrips } from '@/context/tripContext'
import { notificationHelper } from '@/helpers/ui/notificationHelper'
import { useRouter } from 'expo-router'
import { useState } from 'react'

export default function AccountScreen() {
  const { user, logout, deleteAccount } = useAuth()
  const { preference, setPreference } = useTheme()
  const { waitingCount } = useTrips()
  const router = useRouter()
  const [signingOut, setSigningOut] = useState(false)

  const signOut = () => {
    setSigningOut(true)
    // The protected routes take over once signed out, and this screen unmounts
    void logout()
  }

  const removeAccount = async () => {
    const error = await deleteAccount()

    if (error !== null) {
      notificationHelper.error(error)
    }
  }

  if (user === null) {
    return null
  }

  return (
    <Page title="Account" kind="stack">
      <AccountPanel
        username={user.username}
        waitingCount={waitingCount}
        themePreference={preference}
        signingOut={signingOut}
        onThemeChange={setPreference}
        onAddReserve={user.isAdmin ? () => router.push('/reserve/new') : undefined}
        onOpenCredits={() => router.push('/credits')}
        onSignOut={signOut}
        onDeleteAccount={removeAccount}
      />
    </Page>
  )
}
