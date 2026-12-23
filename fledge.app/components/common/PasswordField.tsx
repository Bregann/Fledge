import TextField from '@/components/common/TextField'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeCommonStyles } from '@/styles/commonStyles'
import { Ref, useState } from 'react'
import { Pressable, Text, TextInputInstance, TextInputProps } from 'react-native'

interface PasswordFieldProps extends Omit<TextInputProps, 'style' | 'secureTextEntry'> {
  hint?: string
  ref?: Ref<TextInputInstance>
}

/** A text field that hides what's typed, with a button to show it to check for typos */
export default function PasswordField(props: PasswordFieldProps) {
  const styles = useThemedStyles(makeCommonStyles)
  const [shown, setShown] = useState(false)

  return (
    <TextField
      {...props}
      label="Password"
      secureTextEntry={!shown}
      autoCapitalize="none"
      autoCorrect={false}
      trailing={(
        <Pressable
          onPress={() => setShown((value) => !value)}
          role="button"
          aria-label={shown ? 'Hide password' : 'Show password'}
          style={({ pressed }) => [styles.inputButton, pressed && styles.pressed]}
        >
          <Text style={styles.inputButtonLabel}>{shown ? 'Hide' : 'Show'}</Text>
        </Pressable>
      )}
    />
  )
}
