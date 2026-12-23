import Button from '@/components/common/Button'
import ReserveFact from '@/components/reserves/ReserveFact'
import { reserveMapUrl, formatHectares } from '@/helpers/ui/reserveHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { GetReserveDto } from '@/interfaces/api/reserves/GetReserveDto'
import { makeReserveStyles } from '@/styles/reserveStyles'
import { Linking, View } from 'react-native'

interface ReserveDetailsProps {
  reserve: GetReserveDto
}

/** A reserve's facts and links. Its name, birds and map go above */
export default function ReserveDetails({ reserve }: ReserveDetailsProps) {
  const styles = useThemedStyles(makeReserveStyles)
  const { website } = reserve

  return (
    <View style={styles.details}>
      <View style={styles.facts}>
        <ReserveFact label="County" value={reserve.county} />
        {reserve.operator !== null && <ReserveFact label="Looked after by" value={reserve.operator} />}
        <ReserveFact label="Size" value={formatHectares(reserve.areaHectares)} />
      </View>
      <View style={styles.links}>
        <Button label="Open in Google Maps" icon="external" onPress={() => Linking.openURL(reserveMapUrl(reserve))} style={styles.link} />
        {website !== null && <Button label="Website" icon="external" onPress={() => Linking.openURL(website)} style={styles.link} />}
      </View>
    </View>
  )
}
