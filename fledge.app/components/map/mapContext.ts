import type { Map } from 'maplibre-gl'
import { createContext } from 'react'

/** Gives the web's markers the map they're on. The native library does this itself */
export const MapContext = createContext<Map | null>(null)
