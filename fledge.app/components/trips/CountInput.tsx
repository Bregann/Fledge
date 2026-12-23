import { useTheme } from '@/context/themeContext'
import { HIGHEST_COUNT } from '@/helpers/trips/tripChanges'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeTripStyles } from '@/styles/tripStyles'
import { useState } from 'react'
import { TextInput } from 'react-native'

interface CountInputProps {
  name: string
  count: number
  onChange: (_count: number) => void
}

/** How many there were. Type over it when there are too many to tap for, such as 300 geese */
export default function CountInput({ name, count, onChange }: CountInputProps) {
  const styles = useThemedStyles(makeTripStyles)
  const { theme } = useTheme()
  // What's being typed, saved when they leave it. Null when they aren't typing
  const [draft, setDraft] = useState<string | null>(null)

  const save = () => {
    // Left blank, it stays as it was: the minus button takes a bird off
    if (draft !== null && Number(draft) > 0) {
      onChange(Number(draft))
    }

    setDraft(null)
  }

  return (
    <TextInput
      value={draft ?? String(count)}
      onChangeText={(text) => setDraft(text.replace(/\D/g, ''))}
      onFocus={() => setDraft(String(count))}
      onBlur={save}
      aria-label={`How many: ${name}`}
      inputMode="numeric"
      maxLength={String(HIGHEST_COUNT).length}
      selectTextOnFocus
      returnKeyType="done"
      selectionColor={theme.colours.link}
      style={[styles.count, { width: 26 + 12 * (draft ?? String(count)).length }, draft !== null && styles.countFocused]}
    />
  )
}
