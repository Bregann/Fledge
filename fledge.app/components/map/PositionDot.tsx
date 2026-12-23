import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeMapStyles } from '@/styles/mapStyles'
import { View } from 'react-native'

/** You are here */
export default function PositionDot() {
  const styles = useThemedStyles(makeMapStyles)
  return <View style={styles.positionDot} role="img" aria-label="Where you are" />
}
