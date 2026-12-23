import Button from '@/components/common/Button'
import StateView from '@/components/common/StateView'
import ReserveFact from '@/components/reserves/ReserveFact'
import { reserveMapUrl, formatHectares } from '@/helpers/ui/reserveHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { GetReserveDto } from '@/interfaces/api/reserves/GetReserveDto'
import { makeReserveStyles } from '@/styles/reserveStyles'
import { Linking, View } from 'react-native'

interface ReserveDetailsProps {
  reserve: GetReserveDto
}

/** Everything about a reserve but its name and map, which go above */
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
      <StateView kind="empty" title="Its birds aren't here yet" message="You'll see which birds are likely this month, and collect them as you find them." />
    </View>
  )
}
