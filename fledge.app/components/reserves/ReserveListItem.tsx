import { formatMiles } from '@/helpers/geo/distanceHelper'
import { ListedReserve } from '@/helpers/ui/reserveListHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeReserveStyles } from '@/styles/reserveStyles'
import { Pressable, Text, View } from 'react-native'

interface ReserveListItemProps {
  item: ListedReserve
  onPress: () => void
}

export default function ReserveListItem({ item: { reserve, miles }, onPress }: ReserveListItemProps) {
  const styles = useThemedStyles(makeReserveStyles)

  return (
    <Pressable onPress={onPress} role="button" style={({ pressed }) => [styles.listItem, pressed && styles.listItemPressed]}>
      <View style={styles.listItemText}>
        <Text style={styles.listItemName}>{reserve.name}</Text>
        <Text style={styles.listItemCounty}>{reserve.county}</Text>
      </View>
      {miles !== null && <Text style={styles.listItemDistance}>{formatMiles(miles)}</Text>}
    </Pressable>
  )
}
