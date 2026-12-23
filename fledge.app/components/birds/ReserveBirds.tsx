import CollectionGrid from '@/components/birds/CollectionGrid'
import LikelyBirds from '@/components/birds/LikelyBirds'
import ReserveProgress from '@/components/birds/ReserveProgress'
import StateView from '@/components/common/StateView'
import BadgeStatus from '@/components/game/BadgeStatus'
import { FoundBirds, measureProgress } from '@/helpers/trips/collectionHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { GetReserveBirdsDto } from '@/interfaces/api/birds/GetReserveBirdsDto'
import { ReserveBirdDto } from '@/interfaces/api/birds/ReserveBirdDto'
import { makeBirdStyles } from '@/styles/birdStyles'
import { Text, View } from 'react-native'

interface ReserveBirdsProps {
  /** Undefined while it loads */
  list: GetReserveBirdsDto | undefined
  /** What they've found at this reserve */
  found: FoundBirds
  error: string | null
  onRetry: () => void
  onSelect: (_bird: ReserveBirdDto) => void
}

/** A reserve's bird list: how far they've got, what's about this month, and the birds to collect */
export default function ReserveBirds({ list, found, error, onRetry, onSelect }: ReserveBirdsProps) {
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

  const regulars = list.birds.filter((bird) => bird.isRegular)
  const progress = measureProgress(found, regulars.map((bird) => bird.code))
  const bonus = list.birds.filter((bird) => !bird.isRegular && found.has(bird.code))

  return (
    <View style={styles.sections}>
      <View style={styles.section}>
        <ReserveProgress progress={progress} />
        <BadgeStatus progress={progress} />
      </View>
      {list.includesSurroundings && <Text style={styles.sectionHint}>Few people report birds here, so this also covers about 3 miles around the reserve.</Text>}
      <LikelyBirds birds={list.birds} found={found} onSelect={onSelect} />
      <CollectionGrid title="Collection" hint={`${regulars.length} ${regulars.length === 1 ? 'bird' : 'birds'} regularly found here`} birds={regulars} found={found} onSelect={onSelect} />
      {bonus.length > 0 && <CollectionGrid title="Bonus birds" hint="Less usual here, so they're extra to the collection" birds={bonus} found={found} onSelect={onSelect} />}
    </View>
  )
}
