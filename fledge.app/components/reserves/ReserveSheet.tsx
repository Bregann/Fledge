import Button from '@/components/common/Button'
import IconButton from '@/components/common/IconButton'
import { formatMiles } from '@/helpers/geo/distanceHelper'
import { ListedReserve } from '@/helpers/ui/reserveListHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeReserveStyles } from '@/styles/reserveStyles'
import { Text, View } from 'react-native'

interface ReserveSheetProps {
  item: ListedReserve
  onOpen: () => void
  onClose: () => void
}

/** The reserve picked on a phone's map, under the map */
export default function ReserveSheet({ item: { reserve, miles }, onOpen, onClose }: ReserveSheetProps) {
  const styles = useThemedStyles(makeReserveStyles)

  return (
    <View style={styles.sheet}>
      <View style={styles.sheetHeader}>
        <View style={styles.sheetTitle}>
          <Text style={styles.name} role="heading" aria-level={2}>{reserve.name}</Text>
          <Text style={styles.subtitle}>{miles === null ? reserve.county : `${reserve.county}, ${formatMiles(miles)} away`}</Text>
        </View>
        <IconButton icon="close" label="Close" onPress={onClose} />
      </View>
      <Button label="See this reserve" variant="primary" size="large" onPress={onOpen} />
    </View>
  )
}
