import { useTheme } from '@/context/themeContext'
import { Choice } from '@/helpers/ui/identifyHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { BirdSize } from '@/interfaces/api/birds/BirdTraits'
import { makeIdentifyStyles } from '@/styles/identifyStyles'
import { Pressable, Text, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'

interface SizeQuestionProps {
  choices: Choice<BirdSize>[]
  picked: BirdSize | null
  /** Pressing the one that's picked takes it back */
  onToggle: (_size: BirdSize) => void
}

const widths: Record<BirdSize, number> = { Robin: 20, Blackbird: 28, Pigeon: 40, Goose: 58 }

/** How big it was, beside birds most people know */
export default function SizeQuestion({ choices, picked, onToggle }: SizeQuestionProps) {
  const styles = useThemedStyles(makeIdentifyStyles)
  const { theme } = useTheme()

  return (
    <View style={styles.question} role="group" aria-label="About how big?">
      <Text style={styles.questionTitle} role="heading" aria-level={2}>About how big?</Text>
      <View style={styles.sizes}>
        {choices.map(({ value, label }) => {
          const isPicked = value === picked

          return (
            <Pressable
              key={value}
              onPress={() => onToggle(value)}
              role="button"
              aria-pressed={isPicked}
              style={({ pressed }) => [styles.choice, styles.size, isPicked && styles.choicePicked, pressed && styles.pressed]}
            >
              <Svg width={widths[value]} height={widths[value] * 2 / 3} viewBox="0 0 60 40" fill={isPicked ? theme.colours.onPrimary : theme.colours.link}>
                <Path d="M2 14 12 9c2-6 12-7 15 0 2 5 5 6 12 7 8 1 12 4 19 5-4 3-9 4-13 7-6 5-13 7-20 6C16 33 10 27 10 18l-1-2z" />
              </Svg>
              <Text style={[styles.choiceLabel, isPicked && styles.choiceLabelPicked]}>{label}</Text>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}
