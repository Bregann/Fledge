import SignInForm from '@/components/auth/SignInForm'
import PhotoRing from '@/components/common/PhotoRing'
import { useAuth } from '@/context/authContext'
import { SignInDetails, SignInMode } from '@/helpers/ui/signInHelper'
import { useResponsive } from '@/hooks/ui/useResponsive'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeAuthStyles } from '@/styles/authStyles'
import { Link } from 'expo-router'
import { useState } from 'react'
import { KeyboardAvoidingView, ScrollView, Text, View } from 'react-native'

import kingfisher from '@/assets/photos/kingfisher.jpg'

export default function LoginScreen() {
  const styles = useThemedStyles(makeAuthStyles)
  const { login, register } = useAuth()
  const { isDesktop } = useResponsive()
  const [mode, setMode] = useState<SignInMode>('signIn')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const changeMode = (chosen: SignInMode) => {
    setMode(chosen)
    setError(null)
  }

  const submit = async ({ username, email, password }: SignInDetails) => {
    setSubmitting(true)
    setError(null)
    const message = mode === 'create' ? await register(username, email, password) : await login(username, password)

    // On success the protected routes take over and this screen unmounts
    if (message !== null) {
      setError(message)
      setSubmitting(false)
    }
  }

  return (
    // 'padding' works on both platforms now Android is edge-to-edge (the window no longer resizes for the keyboard)
    <KeyboardAvoidingView style={styles.screen} behavior="padding">
      <ScrollView contentContainerStyle={[styles.scroll, isDesktop && styles.scrollDesktop]} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <PhotoRing source={kingfisher} label="A kingfisher on a branch" size={isDesktop ? 200 : 300} style={isDesktop ? styles.photoDesktop : styles.photo} />
          <View style={styles.brand}>
            <Text style={styles.wordmark} role="heading" aria-level={1}>Fledge</Text>
            <Text style={styles.tagline}>Know what you&apos;re looking at</Text>
          </View>
          <SignInForm mode={mode} error={error} submitting={submitting} onModeChange={changeMode} onSubmit={submit} />
          <Link href="https://www.inaturalist.org/photos/182911525" style={styles.credit}>Photo: SteveM4560, CC BY 4.0, cropped</Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
