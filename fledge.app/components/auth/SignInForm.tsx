import Button from '@/components/common/Button'
import PasswordField from '@/components/common/PasswordField'
import SegmentedControl from '@/components/common/SegmentedControl'
import TextField from '@/components/common/TextField'
import { MINIMUM_PASSWORD_LENGTH, SignInDetails, SignInMode, canSubmitSignIn } from '@/helpers/ui/signInHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeAuthStyles } from '@/styles/authStyles'
import { useRef, useState } from 'react'
import { Text, TextInputInstance, View } from 'react-native'

interface SignInFormProps {
  mode: SignInMode
  error: string | null
  submitting: boolean
  onModeChange: (_mode: SignInMode) => void
  onSubmit: (_details: SignInDetails) => void
}

/** Signing in and creating an account share one form; what's typed is kept when switching between them */
export default function SignInForm({ mode, error, submitting, onModeChange, onSubmit }: SignInFormProps) {
  const styles = useThemedStyles(makeAuthStyles)
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const emailRef = useRef<TextInputInstance>(null)
  const passwordRef = useRef<TextInputInstance>(null)
  const creating = mode === 'create'
  const details = { username, email, password }
  const canSubmit = canSubmitSignIn(mode, details) && !submitting

  const submit = () => {
    if (canSubmit) {
      onSubmit(details)
    }
  }

  return (
    <View style={styles.form}>
      <SegmentedControl
        label="Sign in or create an account"
        options={[{ value: 'signIn', label: 'Sign in' }, { value: 'create', label: 'Create account' }]}
        value={mode}
        onChange={onModeChange}
      />
      <View style={styles.fields}>
        <TextField
          label="Username"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="username"
          textContentType="username"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => (creating ? emailRef : passwordRef).current?.focus()}
        />
        {creating && (
          <TextField
            label="Email"
            ref={emailRef}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            keyboardType="email-address"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => passwordRef.current?.focus()}
          />
        )}
        <PasswordField
          ref={passwordRef}
          value={password}
          onChangeText={setPassword}
          hint={creating ? `At least ${MINIMUM_PASSWORD_LENGTH} characters` : undefined}
          autoComplete={creating ? 'new-password' : 'current-password'}
          textContentType={creating ? 'newPassword' : 'password'}
          returnKeyType="go"
          onSubmitEditing={submit}
        />
      </View>
      {error !== null && <Text style={styles.error} role="alert">{error}</Text>}
      <Button label={creating ? 'Create account' : 'Sign in'} variant="primary" size="large" onPress={submit} disabled={!canSubmit} loading={submitting} />
    </View>
  )
}
