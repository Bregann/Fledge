import { formatNumber } from '@/helpers/ui/wordsHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeCollectionStyles } from '@/styles/collectionStyles'
import { Text, View } from 'react-native'

interface StatTileProps {
  value: number
  label: string
}

export default function StatTile({ value, label }: StatTileProps) {
  const styles = useThemedStyles(makeCollectionStyles)

  return (
    <View style={styles.tile}>
      <Text style={styles.tileValue}>{formatNumber(value)}</Text>
      <Text style={styles.tileLabel}>{label}</Text>
    </View>
  )
}
