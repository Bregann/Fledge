import Button from '@/components/common/Button'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeCommonStyles } from '@/styles/commonStyles'
import { useState } from 'react'
import { Text, View } from 'react-native'

interface DeleteButtonProps {
  /** e.g. "Delete trip" */
  label: string
  /** What they'd lose */
  question: string
  onDelete: () => void
}

/** Asks first, because it can't be undone */
export default function DeleteButton({ label, question, onDelete }: DeleteButtonProps) {
  const styles = useThemedStyles(makeCommonStyles)
  const [isAsking, setIsAsking] = useState(false)

  if (!isAsking) {
    return <Button label={label} onPress={() => setIsAsking(true)} />
  }

  return (
    <View style={styles.question}>
      <Text style={styles.questionText} role="alert">{question}</Text>
      <Button label="Delete it" variant="primary" onPress={onDelete} />
      <Button label="Keep it" onPress={() => setIsAsking(false)} />
    </View>
  )
}
