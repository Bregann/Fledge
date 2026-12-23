import { birdPhotos } from '@/constants/birdPhotos'
import { Credit } from '@/interfaces/Credit'

export const mapCredits: Credit[] = [
  { title: '© OpenStreetMap contributors', detail: 'Open Database License', url: 'https://www.openstreetmap.org/copyright' },
  { title: 'OpenFreeMap', url: 'https://openfreemap.org' },
  { title: '© OpenMapTiles', url: 'https://openmaptiles.org' },
]

export const photoCredits = (): Credit[] => Object.values(birdPhotos)
  .flatMap((photo) => photo ? [{ title: photo.bird, detail: `${photo.by}, ${photo.licence}`, url: photo.url }] : [])
