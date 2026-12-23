import { birdColours } from '@/constants/theme'
import { Choice } from '@/helpers/ui/identifyHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { BirdColour } from '@/interfaces/api/birds/BirdTraits'
import { makeIdentifyStyles } from '@/styles/identifyStyles'
import { Pressable, Text, View } from 'react-native'

interface ChoiceQuestionProps<T extends string> {
  question: string
  choices: Choice<T>[]
  picked: T[]
  /** Pressing one that's picked takes it back */
  onToggle: (_value: T) => void
}

const isColour = (value: string): value is BirdColour => value in birdColours

/** Something they may have noticed about a bird. Colours have a dot of the colour beside them */
export default function ChoiceQuestion<T extends string>({ question, choices, picked, onToggle }: ChoiceQuestionProps<T>) {
  const styles = useThemedStyles(makeIdentifyStyles)

  return (
    <View style={styles.question} role="group" aria-label={question}>
      <Text style={styles.questionTitle} role="heading" aria-level={2}>{question}</Text>
      <View style={styles.choices}>
        {choices.map(({ value, label }) => {
          const isPicked = picked.includes(value)

          return (
            <Pressable
              key={value}
              onPress={() => onToggle(value)}
              role="button"
              aria-pressed={isPicked}
              style={({ pressed }) => [styles.choice, isPicked && styles.choicePicked, pressed && styles.pressed]}
            >
              {isColour(value) && <View style={[styles.dot, { backgroundColor: birdColours[value] }]} />}
              <Text style={[styles.choiceLabel, isPicked && styles.choiceLabelPicked]}>{label}</Text>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}
