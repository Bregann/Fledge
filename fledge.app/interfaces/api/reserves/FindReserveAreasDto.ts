import { ReserveAreaDto } from '@/interfaces/api/reserves/ReserveAreaDto'

export interface FindReserveAreasDto {
  /** The likeliest first */
  areas: ReserveAreaDto[]
}
