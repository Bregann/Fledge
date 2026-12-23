import Button from '@/components/common/Button'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeTripStyles } from '@/styles/tripStyles'
import { useState } from 'react'
import { Text, View } from 'react-native'

interface DeleteTripProps {
  onDelete: () => void
}

/** Asks first, because what was found on the trip goes too */
export default function DeleteTrip({ onDelete }: DeleteTripProps) {
  const styles = useThemedStyles(makeTripStyles)
  const [isAsking, setIsAsking] = useState(false)

  if (!isAsking) {
    return <Button label="Delete trip" onPress={() => setIsAsking(true)} />
  }

  return (
    <View style={styles.buttons}>
      <Text style={styles.statusText} role="alert">Delete this trip? Birds you only found on it will leave your collection, and you can&apos;t undo it.</Text>
      <Button label="Delete it" variant="primary" onPress={onDelete} />
      <Button label="Keep it" onPress={() => setIsAsking(false)} />
    </View>
  )
}
