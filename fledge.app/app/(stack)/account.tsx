import AccountPanel from '@/components/account/AccountPanel'
import Page from '@/components/layout/Page'
import { useAuth } from '@/context/authContext'
import { useTheme } from '@/context/themeContext'
import { useState } from 'react'

export default function AccountScreen() {
  const { user, logout } = useAuth()
  const { preference, setPreference } = useTheme()
  const [signingOut, setSigningOut] = useState(false)

  const signOut = () => {
    setSigningOut(true)
    // The protected routes take over once signed out, and this screen unmounts
    void logout()
  }

  if (user === null) {
    return null
  }

  return (
    <Page title="Account" kind="stack">
      <AccountPanel username={user.username} themePreference={preference} signingOut={signingOut} onThemeChange={setPreference} onSignOut={signOut} />
    </Page>
  )
}
