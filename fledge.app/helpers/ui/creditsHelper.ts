import { birdPhotos } from '@/constants/birdPhotos'
import { Credit } from '@/interfaces/Credit'

export const mapCredits: Credit[] = [
  { title: '© OpenStreetMap contributors', detail: 'Open Database License', url: 'https://www.openstreetmap.org/copyright' },
  { title: 'OpenFreeMap', url: 'https://openfreemap.org' },
  { title: '© OpenMapTiles', url: 'https://openmaptiles.org' },
]

/** Its licence asks for the authors' names, but it can't be used to name anything here */
export const listeningCredits: Credit[] = [
  { title: 'BirdNET+ V3.0, by the BirdNET Team', detail: 'Lasseck, Eibl, Klinck and Kahl, 2026. Apache License 2.0', url: 'https://doi.org/10.5281/zenodo.24362980' },
  { title: 'ONNX Runtime, by Microsoft', detail: 'MIT License', url: 'https://onnxruntime.ai' },
]

export const photoCredits = (): Credit[] => Object.values(birdPhotos)
  .flatMap((photo) => photo ? [{ title: photo.bird, detail: `${photo.by}, ${photo.licence}`, url: photo.url }] : [])
