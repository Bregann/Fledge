import TextField from '@/components/common/TextField'
import { useState } from 'react'

interface TripNotesProps {
  notes: string
  onChange: (_notes: string) => void
}

/** Saved as they're typed. Give it the trip's id as its key, because it only reads `notes` at the start */
export default function TripNotes({ notes, onChange }: TripNotesProps) {
  const [text, setText] = useState(notes)

  return (
    <TextField
      label="Notes"
      value={text}
      onChangeText={(typed) => {
        setText(typed)
        onChange(typed)
      }}
      placeholder="Weather, hides, who you met"
      maxLength={2000}
      multiline
    />
  )
}
