import { Noticed } from '@/interfaces/Noticed'

/** A bird they couldn't put a name to, to settle later */
export interface UnsureSightingDto extends Noticed {
  /** Made on the device */
  id: string
  foundAt: string
  /** The codes of the birds it's between, or empty when it's anything that fits */
  candidates: string[]
}
