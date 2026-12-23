import CollectionGrid from '@/components/birds/CollectionGrid'
import LikelyBirds from '@/components/birds/LikelyBirds'
import StateView from '@/components/common/StateView'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { GetReserveBirdsDto } from '@/interfaces/api/birds/GetReserveBirdsDto'
import { ReserveBirdDto } from '@/interfaces/api/birds/ReserveBirdDto'
import { makeBirdStyles } from '@/styles/birdStyles'
import { Text, View } from 'react-native'

interface ReserveBirdsProps {
  /** Undefined while it loads */
  list: GetReserveBirdsDto | undefined
  error: string | null
  onRetry: () => void
  onSelect: (_bird: ReserveBirdDto) => void
}

/** A reserve's bird list: what's about this month, and the birds to collect */
export default function ReserveBirds({ list, error, onRetry, onSelect }: ReserveBirdsProps) {
  const styles = useThemedStyles(makeBirdStyles)

  if (!list) {
    return error === null ? <StateView kind="loading" /> : <StateView kind="error" message={error} onRetry={onRetry} />
  }

  if (!list.isReady) {
    return (
      <View>
        <StateView kind="loading" />
        <Text style={styles.making} role="status">Making this reserve&apos;s bird list. It only has to be done once, and takes about half a minute.</Text>
      </View>
    )
  }

  if (list.birds.length === 0) {
    return <StateView kind="empty" title="No bird list yet" message="Nobody has shared any bird records from here." />
  }

  return (
    <View style={styles.sections}>
      {list.includesSurroundings && <Text style={styles.sectionHint}>Few people report birds here, so this also covers about 3 miles around the reserve.</Text>}
      <LikelyBirds birds={list.birds} onSelect={onSelect} />
      <CollectionGrid birds={list.birds.filter((bird) => bird.isRegular)} onSelect={onSelect} />
    </View>
  )
}
