import BirdPhoto from '@/components/birds/BirdPhoto'
import Icon from '@/components/common/Icon'
import { useTheme } from '@/context/themeContext'
import { lowerFirst } from '@/helpers/ui/wordsHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { LookalikesDto } from '@/interfaces/api/birds/LookalikesDto'
import { makeIdentifyStyles } from '@/styles/identifyStyles'
import { Pressable, Text, View } from 'react-native'

interface LookalikeItemProps {
  pair: LookalikesDto
  birdName: (_code: string) => string
  /** On the first bird's own page, where only the other needs naming */
  onlySecond?: boolean
  onPress: () => void
}

/** Two birds that are easily mixed up, and what to look at */
export default function LookalikeItem({ pair, birdName, onlySecond, onPress }: LookalikeItemProps) {
  const styles = useThemedStyles(makeIdentifyStyles)
  const { theme } = useTheme()
  const second = birdName(pair.second)

  return (
    <Pressable onPress={onPress} role="button" style={({ pressed }) => [styles.match, pressed && styles.rowPressed]}>
      {!onlySecond && <BirdPhoto code={pair.first} name={birdName(pair.first)} size={52} />}
      <BirdPhoto code={pair.second} name={second} size={52} />
      <View style={styles.matchText}>
        <Text style={styles.matchName}>{onlySecond ? second : `${birdName(pair.first)} or ${lowerFirst(second)}?`}</Text>
        <Text style={styles.matchTip}>Check: {lowerFirst(pair.checks[0].what)}</Text>
      </View>
      <Icon name="chevronRight" size={20} colour={theme.colours.muted} />
    </Pressable>
  )
}
