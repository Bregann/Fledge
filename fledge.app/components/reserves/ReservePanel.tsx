import IconButton from '@/components/common/IconButton'
import StateView from '@/components/common/StateView'
import ReserveDetails from '@/components/reserves/ReserveDetails'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { GetReserveDto } from '@/interfaces/api/reserves/GetReserveDto'
import { makeReserveStyles } from '@/styles/reserveStyles'
import { ReactNode } from 'react'
import { ScrollView, Text, View } from 'react-native'

interface ReservePanelProps {
  /** Known before the rest has loaded */
  name: string
  /** Undefined while it loads */
  reserve: GetReserveDto | undefined
  error: string | null
  onRetry: () => void
  onClose: () => void
  /** Only for the admin */
  onEdit?: () => void
  /** Its birds */
  children?: ReactNode
}

/** The reserve picked on a wide screen's map, beside the map */
export default function ReservePanel({ name, reserve, error, onRetry, onClose, onEdit, children }: ReservePanelProps) {
  const styles = useThemedStyles(makeReserveStyles)

  return (
    <ScrollView contentContainerStyle={styles.panel}>
      <View style={styles.panelHeader}>
        <IconButton icon="chevronLeft" label="Back to the list" onPress={onClose} />
        <Text style={[styles.name, styles.panelName]} role="heading" aria-level={2}>{name}</Text>
      </View>
      {reserve && children}
      {reserve && <ReserveDetails reserve={reserve} onEdit={onEdit} />}
      {!reserve && (error === null ? <StateView kind="loading" /> : <StateView kind="error" message={error} onRetry={onRetry} />)}
    </ScrollView>
  )
}
