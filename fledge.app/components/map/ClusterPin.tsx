import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeMapStyles } from '@/styles/mapStyles'
import { Pressable, Text } from 'react-native'

interface ClusterPinProps {
  count: number
  onPress: () => void
}

/** Several reserves too close together to show. Pressing it zooms in until they separate */
export default function ClusterPin({ count, onPress }: ClusterPinProps) {
  const styles = useThemedStyles(makeMapStyles)

  return (
    <Pressable onPress={onPress} role="button" aria-label={`${count} reserves. Zoom in`} style={({ pressed }) => [styles.cluster, pressed && styles.pressed]}>
      <Text style={styles.clusterCount}>{count}</Text>
    </Pressable>
  )
}
