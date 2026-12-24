import Button from '@/components/common/Button'
import StateView from '@/components/common/StateView'
import ReserveListItem from '@/components/reserves/ReserveListItem'
import { ListedReserve } from '@/helpers/ui/reserveListHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeReserveStyles } from '@/styles/reserveStyles'
import { ReserveSummaryDto } from '@/interfaces/api/reserves/ReserveSummaryDto'
import { FlatList, ScrollView, Text } from 'react-native'

interface ReserveListProps {
  items: ListedReserve[]
  search: string
  /** Why there are none, if it isn't the search */
  emptyMessage?: string
  onSelect: (_reserve: ReserveSummaryDto) => void
  /** Only for the admin */
  onAdd?: () => void
}

/** Every reserve on the map as a list, so nobody has to use the map to find one */
export default function ReserveList({ items, search, emptyMessage, onSelect, onAdd }: ReserveListProps) {
  const styles = useThemedStyles(makeReserveStyles)

  const addButton = onAdd && <Button label="Add a reserve" icon="plus" onPress={onAdd} style={styles.listAdd} />

  if (items.length === 0) {
    return (
      <ScrollView keyboardShouldPersistTaps="handled">
        {search.trim() === ''
          ? <StateView kind="empty" title="No reserves to show" message={emptyMessage ?? "They're still being fetched. Try again in a few minutes."} />
          : <StateView kind="empty" title="No reserves found" message={`Nothing matches “${search.trim()}”. Try part of the name, or the county.`} />}
        {addButton}
      </ScrollView>
    )
  }

  return (
    <FlatList
      data={items}
      keyExtractor={({ reserve }) => String(reserve.id)}
      renderItem={({ item }) => <ReserveListItem item={item} onPress={() => onSelect(item.reserve)} />}
      ListHeaderComponent={<Text style={styles.listHeading} role="heading" aria-level={2}>{items[0].miles === null ? 'Reserves' : 'Nearest reserves'}</Text>}
      ListFooterComponent={addButton}
      contentContainerStyle={styles.listContent}
      keyboardShouldPersistTaps="handled"
    />
  )
}
