/** "124 hectares" */
export const formatHectares = (hectares: number): string => {
  if (hectares < 1) {
    return 'Under a hectare'
  }

  const rounded = Math.round(hectares)
  // Not toLocaleString: Android's JavaScript engine can lack the locale
  return `${String(rounded).replace(/\B(?=(\d{3})+$)/g, ',')} ${rounded === 1 ? 'hectare' : 'hectares'}`
}

/** Opens the Google Maps app where there is one, otherwise its website */
export const reserveMapUrl = ({ latitude, longitude }: { latitude: number, longitude: number }): string =>
  `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`
