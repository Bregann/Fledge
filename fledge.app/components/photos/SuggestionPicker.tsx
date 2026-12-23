import BirdPhoto from '@/components/birds/BirdPhoto'
import Icon from '@/components/common/Icon'
import { useTheme } from '@/context/themeContext'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { BirdMatch, BirdSuggestionDto } from '@/interfaces/api/photos/BirdSuggestionDto'
import { makePhotoStyles } from '@/styles/photoStyles'
import { Pressable, Text, View } from 'react-native'

interface SuggestionPickerProps {
  /** The best match first */
  suggestions: BirdSuggestionDto[]
  birdName: (_code: string) => string
  /** A bird's code */
  chosen: string | null
  onChoose: (_code: string) => void
}

const matchNames: Record<BirdMatch, string> = { Good: 'Good match', Possible: 'Possible', Unlikely: 'Less likely' }

/** What their photo could be of, for them to compare with and choose from. It never chooses for them */
export default function SuggestionPicker({ suggestions, birdName, chosen, onChoose }: SuggestionPickerProps) {
  const styles = useThemedStyles(makePhotoStyles)
  const { theme } = useTheme()

  return (
    <View style={styles.suggestions} role="radiogroup" aria-label="Which looks right?">
      {suggestions.map(({ code, match, reason }) => (
        <Pressable
          key={code}
          onPress={() => onChoose(code)}
          role="radio"
          aria-checked={code === chosen}
          style={({ pressed }) => [styles.suggestion, code === chosen && styles.suggestionChosen, pressed && styles.pressed]}
        >
          <BirdPhoto code={code} name={birdName(code)} size={76} />
          <View style={styles.suggestionText}>
            <View style={styles.suggestionHeading}>
              <Text style={styles.suggestionName}>{birdName(code)}</Text>
              <Text style={styles.suggestionMatch}>{matchNames[match]}</Text>
            </View>
            <Text style={styles.hint}>{reason}</Text>
          </View>
          {code === chosen && <Icon name="check" size={22} strokeWidth={2.6} colour={theme.colours.link} />}
        </Pressable>
      ))}
    </View>
  )
}
