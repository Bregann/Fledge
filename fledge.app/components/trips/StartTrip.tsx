import IconButton from '@/components/common/IconButton'
import SearchField from '@/components/common/SearchField'
import ReserveListItem from '@/components/reserves/ReserveListItem'
import { ListedReserve } from '@/helpers/ui/reserveListHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { ReserveSummaryDto } from '@/interfaces/api/reserves/ReserveSummaryDto'
import { makeTripStyles } from '@/styles/tripStyles'
import { ActivityIndicator, Text, View } from 'react-native'

interface StartTripProps {
  /** Reserves that match the search: the nearest first once they've shared where they are */
  items: ListedReserve[]
  search: string
  locating: boolean
  onSearchChange: (_search: string) => void
  onLocate: () => void
  onStart: (_reserve: ReserveSummaryDto) => void
}

const MOST_SHOWN = 5

/** Picks the reserve for a new trip, by name or by being there */
export default function StartTrip({ items, search, locating, onSearchChange, onLocate, onStart }: StartTripProps) {
  const styles = useThemedStyles(makeTripStyles)
  const isSearching = search.trim() !== ''
  const isNear = items[0]?.miles !== undefined && items[0].miles !== null
  const shown = isSearching || isNear ? items.slice(0, MOST_SHOWN) : []

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} role="heading" aria-level={2}>Which reserve are you at?</Text>
      <View style={styles.startRow}>
        <SearchField value={search} onChange={onSearchChange} placeholder="Find a reserve" label="Find a reserve by name or county" />
        {locating
          ? <View style={styles.startLocate}><ActivityIndicator aria-label="Finding where you are" /></View>
          : <IconButton icon="locate" label="Reserves near me" onPress={onLocate} style={styles.startLocate} />}
      </View>
      {shown.length > 0 && (
        <View style={styles.card}>
          {shown.map((item) => <ReserveListItem key={item.reserve.id} item={item} onPress={() => onStart(item.reserve)} />)}
        </View>
      )}
      {isSearching && items.length === 0 && <Text style={styles.hint}>No reserve matches “{search.trim()}”. Try part of the name, or the county.</Text>}
      {!isSearching && !isNear && <Text style={styles.hint}>Choose one to start your trip. You can start from a reserve&apos;s page too.</Text>}
    </View>
  )
}
