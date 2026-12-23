import { BirdDto } from '@/interfaces/api/birds/BirdDto'
import { LookalikesDto } from '@/interfaces/api/birds/LookalikesDto'
import { SeasonalSetDto } from '@/interfaces/api/birds/SeasonalSetDto'

export interface GetBirdsDto {
  birds: BirdDto[]
  lookalikes: LookalikesDto[]
  sets: SeasonalSetDto[]
}
