import ChoiceQuestion from '@/components/identify/ChoiceQuestion'
import SizeQuestion from '@/components/identify/SizeQuestion'
import { Choices } from '@/helpers/ui/identifyHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { Noticed } from '@/interfaces/Noticed'
import { makeIdentifyStyles } from '@/styles/identifyStyles'
import { View } from 'react-native'

interface QuestionsProps {
  choices: Choices
  noticed: Noticed
  onChange: (_noticed: Noticed) => void
}

/** What they noticed about a bird. Every question can be skipped */
export default function Questions({ choices, noticed, onChange }: QuestionsProps) {
  const styles = useThemedStyles(makeIdentifyStyles)
  const { size, place, action, colours } = noticed

  return (
    <View style={styles.questions}>
      <ChoiceQuestion
        question="Where was it?"
        choices={choices.places}
        picked={place === null ? [] : [place]}
        onToggle={(value) => onChange({ ...noticed, place: value === place ? null : value })}
      />
      <SizeQuestion choices={choices.sizes} picked={size} onToggle={(value) => onChange({ ...noticed, size: value === size ? null : value })} />
      <ChoiceQuestion
        question="Which colours stood out?"
        choices={choices.colours}
        picked={colours}
        onToggle={(value) => onChange({ ...noticed, colours: colours.includes(value) ? colours.filter((colour) => colour !== value) : [...colours, value] })}
      />
      <ChoiceQuestion
        question="What was it doing?"
        choices={choices.actions}
        picked={action === null ? [] : [action]}
        onToggle={(value) => onChange({ ...noticed, action: value === action ? null : value })}
      />
    </View>
  )
}
