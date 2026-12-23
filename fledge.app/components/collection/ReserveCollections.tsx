import ReserveCollectionItem from '@/components/collection/ReserveCollectionItem'
import { ReserveCollection } from '@/helpers/trips/reserveCollectionHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeCollectionStyles } from '@/styles/collectionStyles'
import { Text, View } from 'react-native'

interface ReserveCollectionsProps {
  collections: ReserveCollection[]
  reserveName: (_id: number) => string
  onSelect: (_reserveId: number) => void
}

export default function ReserveCollections({ collections, reserveName, onSelect }: ReserveCollectionsProps) {
  const styles = useThemedStyles(makeCollectionStyles)

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} role="heading" aria-level={2}>{`${collections.length} ${collections.length === 1 ? 'reserve' : 'reserves'} started`}</Text>
      <View style={styles.card}>
        {collections.map((collection) => (
          <ReserveCollectionItem key={collection.reserveId} collection={collection} name={reserveName(collection.reserveId)} onPress={() => onSelect(collection.reserveId)} />
        ))}
      </View>
      <Text style={styles.itemDetail}>Bronze is a quarter of a reserve&apos;s birds, silver is half and gold is three quarters.</Text>
    </View>
  )
}
