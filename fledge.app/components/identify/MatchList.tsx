import Button from '@/components/common/Button'
import MatchItem from '@/components/identify/MatchItem'
import { FoundBirds } from '@/helpers/trips/collectionHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { NamedBird } from '@/interfaces/NamedBird'
import { makeIdentifyStyles } from '@/styles/identifyStyles'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'

interface MatchListProps {
  /** The likeliest first, if that's known */
  matches: NamedBird[]
  /** e.g. "at Minsmere in December" */
  where: string
  /** Whether it's known which are the likeliest there */
  isRanked: boolean
  /** What's been found at the reserve, or anywhere if there isn't one */
  found: FoundBirds
  /** Left out when there's nothing to clear */
  onClear?: () => void
  onSelect: (_bird: NamedBird) => void
}

const SHORT_LIST = 5

/** The birds that fit what they noticed */
export default function MatchList({ matches, where, isRanked, found, onClear, onSelect }: MatchListProps) {
  const styles = useThemedStyles(makeIdentifyStyles)
  const [showAll, setShowAll] = useState(false)
  const verb = matches.length === 1 ? 'fits' : 'fit'
  const title = onClear ? `${matches.length} ${matches.length === 1 ? 'bird' : 'birds'} ${verb}` : `${matches.length} birds to start with`

  return (
    <View style={styles.section}>
      <View>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle} role="heading" aria-level={2} aria-live="polite">{title}</Text>
          {onClear && (
            <Pressable onPress={onClear} role="button" style={({ pressed }) => [styles.textButton, pressed && styles.pressed]}>
              <Text style={styles.textButtonLabel}>Clear answers</Text>
            </Pressable>
          )}
        </View>
        <Text style={styles.hint}>
          {matches.length === 0 ? `No bird usually found ${where} fits all of that. Try taking back the answer you're least sure of.` : `Found ${where}${isRanked ? ', the likeliest first' : ''}`}
        </Text>
      </View>
      {matches.length > 0 && (
        <View style={styles.card}>
          {(showAll ? matches : matches.slice(0, SHORT_LIST)).map((bird) => (
            <MatchItem key={bird.code} bird={bird} isNew={!found.has(bird.code)} onPress={() => onSelect(bird)} />
          ))}
        </View>
      )}
      {matches.length > SHORT_LIST && <Button label={showAll ? 'Show fewer' : `Show all ${matches.length}`} onPress={() => setShowAll(!showAll)} />}
    </View>
  )
}
