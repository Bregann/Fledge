import IconButton from '@/components/common/IconButton'
import { useResponsive } from '@/hooks/ui/useResponsive'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeMapStyles } from '@/styles/mapStyles'
import { makeReserveStyles } from '@/styles/reserveStyles'
import { ReactNode } from 'react'
import { ScrollView, Text, View } from 'react-native'

interface ReserveStepProps {
  title: string
  message: string
  onBack: () => void
  /** Stays in sight under a long step */
  footer?: ReactNode
  children?: ReactNode
}

/** One step of adding a reserve, next to the map */
export default function ReserveStep({ title, message, onBack, footer, children }: ReserveStepProps) {
  const styles = useThemedStyles(makeReserveStyles)
  const mapStyles = useThemedStyles(makeMapStyles)
  const { isDesktop } = useResponsive()

  return (
    <View style={isDesktop ? mapStyles.stepDesktop : mapStyles.step}>
      <ScrollView style={styles.stepScroll} contentContainerStyle={styles.step} keyboardShouldPersistTaps="handled">
        <View style={styles.panelHeader}>
          <IconButton icon="chevronLeft" label="Back" onPress={onBack} />
          <Text style={[styles.name, styles.panelName]} role="heading" aria-level={1}>{title}</Text>
        </View>
        <Text style={styles.roughNote}>{message}</Text>
        {children}
      </ScrollView>
      {footer !== undefined && <View style={styles.stepFooter}>{footer}</View>}
    </View>
  )
}
