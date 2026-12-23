import { BirdDto } from '@/interfaces/api/birds/BirdDto'
import { LookalikesDto } from '@/interfaces/api/birds/LookalikesDto'

export interface GetBirdsDto {
  birds: BirdDto[]
  lookalikes: LookalikesDto[]
}
