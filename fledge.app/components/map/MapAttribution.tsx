import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeMapStyles } from '@/styles/mapStyles'
import { Linking, Pressable, Text, View } from 'react-native'

interface MapAttributionProps {
  /** Clears something over the bottom of the map */
  bottom?: number
}

/** Who made the map. OpenStreetMap's licence needs this wherever its map or its reserve boundaries show */
export default function MapAttribution({ bottom = 0 }: MapAttributionProps) {
  const styles = useThemedStyles(makeMapStyles)

  return (
    <View style={[styles.attribution, { bottom }]}>
      <Pressable role="link" onPress={() => Linking.openURL('https://openfreemap.org')} hitSlop={{ top: 12, bottom: 12 }}>
        <Text style={styles.attributionText}>OpenFreeMap © OpenMapTiles</Text>
      </Pressable>
      <Pressable role="link" onPress={() => Linking.openURL('https://www.openstreetmap.org/copyright')} hitSlop={{ top: 12, bottom: 12 }}>
        <Text style={styles.attributionText}>© OpenStreetMap</Text>
      </Pressable>
    </View>
  )
}
