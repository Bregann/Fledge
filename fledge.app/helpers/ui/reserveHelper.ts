import { countWords } from '@/helpers/ui/wordsHelper'

/** "124 hectares" */
export const formatHectares = (hectares: number): string => {
  if (hectares < 1) {
    return 'Under a hectare'
  }

  const rounded = Math.round(hectares)
  return countWords(rounded, 'hectare')
}

/** Opens the Google Maps app where there is one, otherwise its website */
export const reserveMapUrl = ({ latitude, longitude }: { latitude: number, longitude: number }): string =>
  `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`
