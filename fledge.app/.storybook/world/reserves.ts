import { GetReserveDto } from '@/interfaces/api/reserves/GetReserveDto'
import { ReserveAreaDto } from '@/interfaces/api/reserves/ReserveAreaDto'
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
  isRoughArea: false,
  boundary: [[[[-1.33, 53.735], [-1.29, 53.735], [-1.285, 53.748], [-1.325, 53.75], [-1.33, 53.735]]]],
}

/** What OpenStreetMap might have around Strumpshaw */
export const storyAreas: ReserveAreaDto[] = [
  { osm: 'way/1', name: 'Strumpshaw Fen', kind: 'Nature reserve', operator: 'RSPB', areaHectares: 254, isAdded: false, boundary: [[[[1.44, 52.6], [1.47, 52.6], [1.465, 52.612], [1.445, 52.613], [1.44, 52.6]]]] },
  { osm: 'way/2', name: 'Surlingham Church Marsh', kind: 'Nature reserve', operator: 'RSPB', areaHectares: 68, isAdded: true, boundary: [[[[1.4, 52.605], [1.41, 52.605], [1.41, 52.611], [1.4, 52.605]]]] },
  { osm: 'relation/3', name: 'Rockland Broad', kind: 'Water', operator: null, areaHectares: 20, isAdded: false, boundary: [[[[1.44, 52.588], [1.45, 52.588], [1.45, 52.592], [1.44, 52.588]]]] },
]
