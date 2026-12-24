import Button from '@/components/common/Button'
import ReserveFact from '@/components/reserves/ReserveFact'
import { reserveMapUrl, formatHectares } from '@/helpers/ui/reserveHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { GetReserveDto } from '@/interfaces/api/reserves/GetReserveDto'
import { makeReserveStyles } from '@/styles/reserveStyles'
import { Linking, Text, View } from 'react-native'

interface ReserveDetailsProps {
  reserve: GetReserveDto
  /** Only for the admin */
  onEdit?: () => void
}

/** A reserve's facts and links. Its name, birds and map go above */
export default function ReserveDetails({ reserve, onEdit }: ReserveDetailsProps) {
  const styles = useThemedStyles(makeReserveStyles)
  const { website } = reserve

  return (
    <View style={styles.details}>
      <View style={styles.facts}>
        <ReserveFact label="County" value={reserve.county} />
        {reserve.operator !== null && <ReserveFact label="Looked after by" value={reserve.operator} />}
        {!reserve.isRoughArea && <ReserveFact label="Size" value={formatHectares(reserve.areaHectares)} />}
      </View>
      {reserve.isRoughArea && <Text style={styles.roughNote}>The circle on the map is only roughly where it is. Nobody has drawn its edges on OpenStreetMap yet.</Text>}
      <View style={styles.links}>
        <Button label="Open in Google Maps" icon="external" onPress={() => Linking.openURL(reserveMapUrl(reserve))} style={styles.link} />
        {website !== null && <Button label="Website" icon="external" onPress={() => Linking.openURL(website)} style={styles.link} />}
        {onEdit !== undefined && <Button label="Edit reserve" onPress={onEdit} style={styles.link} />}
      </View>
    </View>
  )
}
