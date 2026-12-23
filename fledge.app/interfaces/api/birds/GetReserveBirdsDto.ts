import { ReserveBirdDto } from '@/interfaces/api/birds/ReserveBirdDto'

export interface GetReserveBirdsDto {
  /** False while the server makes the list */
  isReady: boolean
  includesSurroundings: boolean
  birds: ReserveBirdDto[]
}
