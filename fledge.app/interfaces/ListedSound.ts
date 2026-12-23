/** A bird that's been heard, ready to show */
export interface ListedSound {
  code: string
  name: string
  /** What it sounds like */
  sound: string
  /** How sure Fledge is, in words */
  sureness: string
  /** Anything that makes it less likely, e.g. that it isn't usually about */
  note: string | null
  /** They hadn't found it at this reserve before */
  isNew: boolean
  isCalling: boolean
  /** Roughly how many seconds of listening since its last call */
  ago: number
  /** 'added' from here, or on the trip 'before' it was heard. Null when there's no trip to put it on */
  onTrip: 'no' | 'added' | 'before' | null
}
