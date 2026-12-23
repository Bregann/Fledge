import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeReserveStyles } from '@/styles/reserveStyles'
import { Text, View } from 'react-native'

interface ReserveFactProps {
  label: string
  value: string
}

export default function ReserveFact({ label, value }: ReserveFactProps) {
  const styles = useThemedStyles(makeReserveStyles)

  return (
    <View style={styles.fact}>
      <Text style={styles.factLabel}>{label}</Text>
      <Text style={styles.factValue}>{value}</Text>
    </View>
  )
}
