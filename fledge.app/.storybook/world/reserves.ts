import { GetReserveDto } from '@/interfaces/api/reserves/GetReserveDto'
import { ReserveSummaryDto } from '@/interfaces/api/reserves/ReserveSummaryDto'

// Real names in roughly the right places, for the map's stories

export const storyReserves: ReserveSummaryDto[] = [
  { id: 1, name: 'Bempton Cliffs', county: 'East Riding of Yorkshire', longitude: -0.17, latitude: 54.15 },
  { id: 2, name: 'Blacktoft Sands', county: 'East Riding of Yorkshire', longitude: -0.73, latitude: 53.7 },
  { id: 3, name: 'Fairburn Ings', county: 'North Yorkshire', longitude: -1.31, latitude: 53.74 },
  { id: 4, name: "St Aidan's", county: 'West Yorkshire', longitude: -1.39, latitude: 53.75 },
  { id: 5, name: 'Loch Garten', county: 'Highland', longitude: -3.7, latitude: 57.24 },
  { id: 6, name: 'Minsmere', county: 'Suffolk', longitude: 1.62, latitude: 52.24 },
]

export const storyReserve: GetReserveDto = {
  ...storyReserves[2],
  operator: 'RSPB',
  website: 'https://example.com/fairburn-ings',
  areaHectares: 286,
  boundary: [[[[-1.33, 53.735], [-1.29, 53.735], [-1.285, 53.748], [-1.325, 53.75], [-1.33, 53.735]]]],
}
