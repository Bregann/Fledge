import { useTheme } from '@/context/themeContext'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeCommonStyles } from '@/styles/commonStyles'
import { ReactNode, Ref, useState } from 'react'
import { Text, TextInput, TextInputInstance, TextInputProps, View } from 'react-native'

interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label: string
  /** A rule to know before typing, e.g. the shortest password allowed */
  hint?: string
  ref?: Ref<TextInputInstance>
  /** A button inside the end of the field, e.g. show password */
  trailing?: ReactNode
}

export default function TextField({ label, hint, ref, trailing, ...inputProps }: TextFieldProps) {
  const styles = useThemedStyles(makeCommonStyles)
  const { theme } = useTheme()
  const [focused, setFocused] = useState(false)

  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.inputRow}>
        <TextInput
          {...inputProps}
          ref={ref}
          aria-label={hint === undefined ? label : `${label}. ${hint}`}
          placeholderTextColor={theme.colours.muted}
          selectionColor={theme.colours.link}
          style={[styles.input, inputProps.multiline && styles.inputMultiline, focused && styles.inputFocused, trailing !== undefined && styles.inputWithTrailing]}
          onFocus={(event) => {
            setFocused(true)
            inputProps.onFocus?.(event)
          }}
          onBlur={(event) => {
            setFocused(false)
            inputProps.onBlur?.(event)
          }}
        />
        {trailing !== undefined && <View style={styles.inputTrailing}>{trailing}</View>}
      </View>
      {hint !== undefined && <Text style={styles.fieldHint}>{hint}</Text>}
    </View>
  )
}
