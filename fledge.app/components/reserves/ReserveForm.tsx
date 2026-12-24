import Button from '@/components/common/Button'
import TextField from '@/components/common/TextField'
import { ReserveFields, canSaveReserve } from '@/helpers/ui/newReserveHelper'
import { useThemedStyles } from '@/hooks/ui/useThemedStyles'
import { makeReserveStyles } from '@/styles/reserveStyles'
import { useRef, useState } from 'react'
import { TextInputInstance, View } from 'react-native'

interface ReserveFormProps {
  /** What to start with */
  initial: ReserveFields
  saveLabel: string
  saving: boolean
  onSave: (_fields: ReserveFields) => void
}

/** What a reserve is called, where it is and who looks after it */
export default function ReserveForm({ initial, saveLabel, saving, onSave }: ReserveFormProps) {
  const styles = useThemedStyles(makeReserveStyles)
  const [fields, setFields] = useState(initial)
  const countyRef = useRef<TextInputInstance>(null)
  const operatorRef = useRef<TextInputInstance>(null)
  const canSave = canSaveReserve(fields) && !saving

  const save = () => {
    if (canSave) {
      onSave(fields)
    }
  }

  return (
    <View style={styles.form}>
      <TextField
        label="Name"
        value={fields.name}
        onChangeText={(name) => setFields({ ...fields, name })}
        maxLength={100}
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => countyRef.current?.focus()}
      />
      <TextField
        label="County"
        ref={countyRef}
        value={fields.county}
        onChangeText={(county) => setFields({ ...fields, county })}
        maxLength={60}
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => operatorRef.current?.focus()}
      />
      <TextField
        label="Looked after by"
        hint="Leave it empty if you're not sure"
        ref={operatorRef}
        value={fields.operator}
        onChangeText={(operator) => setFields({ ...fields, operator })}
        maxLength={200}
        returnKeyType="done"
        onSubmitEditing={save}
      />
      <Button label={saveLabel} variant="primary" size="large" onPress={save} disabled={!canSaveReserve(fields)} loading={saving} />
    </View>
  )
}
