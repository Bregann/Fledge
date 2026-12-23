import Icon from '@/components/common/Icon'
import Ring from '@/components/common/Ring'
import { useTheme } from '@/context/themeContext'
import { SetProgress, describeSeason, isFinished } from '@/helpers/game/seasonalSetHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeGameStyles } from '@/styles/gameStyles'
import { Pressable, Text, View } from 'react-native'

interface SetItemProps {
  progress: SetProgress
  onPress: () => void
}

/** A seasonal set in a list */
export default function SetItem({ progress, onPress }: SetItemProps) {
  const styles = useThemedStyles(makeGameStyles)
  const { theme: { colours } } = useTheme()
  const { set, found } = progress
  const total = set.birds.length

  return (
    <Pressable onPress={onPress} role="button" style={({ pressed }) => [styles.item, pressed && styles.itemPressed]}>
      <Ring size={64} thickness={8} total={total} track={colours.ringTrack} arcs={[{ count: found.size, colour: colours.seen }]}>
        {isFinished(progress)
          ? <Icon name="check" size={26} colour={colours.link} strokeWidth={2.6} />
          : <Text aria-hidden style={styles.ringCount}>{found.size}</Text>}
      </Ring>
      <View style={styles.itemText}>
        <Text style={styles.itemName}>{set.name}</Text>
        <Text style={styles.itemDetail}>{isFinished(progress) ? `All ${total} birds` : `${found.size} of ${total} birds`}</Text>
        <Text style={styles.itemDetail}>{describeSeason(set)}</Text>
      </View>
      <Icon name="chevronRight" size={20} colour={colours.muted} />
    </Pressable>
  )
}
