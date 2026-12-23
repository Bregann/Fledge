import { Theme } from '@/constants/theme'
import type { FilterSpecification, StyleSpecification } from '@maplibre/maplibre-gl-style-spec'

const TILES = 'openmaptiles'

const placeLabels = (theme: Theme, id: string, filter: FilterSpecification, minzoom: number, size: number): StyleSpecification['layers'][number] => ({
  id,
  type: 'symbol',
  source: TILES,
  'source-layer': 'place',
  minzoom,
  filter,
  layout: {
    'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']],
    'text-font': ['Noto Sans Regular'],
    'text-size': size,
    'text-max-width': 8,
  },
  paint: { 'text-color': theme.colours.mapLabel, 'text-halo-color': theme.colours.mapLand, 'text-halo-width': 1.5 },
})

/**
 * A quiet map in the app's own colours, so the pins stand out: water, wetland, woods, towns and main roads.
 * The data is OpenFreeMap's (free, no key), whose layers are described at https://openmaptiles.org/schema/
 */
export const makeMapStyle = (theme: Theme): StyleSpecification => {
  const { colours } = theme

  return {
    version: 8,
    glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    sources: { [TILES]: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' } },
    layers: [
      { id: 'land', type: 'background', paint: { 'background-color': colours.mapLand } },
      {
        id: 'towns',
        type: 'fill',
        source: TILES,
        'source-layer': 'landuse',
        filter: ['in', ['get', 'class'], ['literal', ['residential', 'suburb', 'commercial', 'industrial', 'retail']]],
        paint: { 'fill-color': colours.mapTown },
      },
      { id: 'woods', type: 'fill', source: TILES, 'source-layer': 'landcover', filter: ['==', ['get', 'class'], 'wood'], paint: { 'fill-color': colours.mapWood } },
      { id: 'wetland', type: 'fill', source: TILES, 'source-layer': 'landcover', filter: ['==', ['get', 'class'], 'wetland'], paint: { 'fill-color': colours.mapWetland } },
      { id: 'rivers', type: 'line', source: TILES, 'source-layer': 'waterway', paint: { 'line-color': colours.mapRiver, 'line-width': 1.2 } },
      { id: 'water', type: 'fill', source: TILES, 'source-layer': 'water', paint: { 'fill-color': colours.mapSea, 'fill-outline-color': colours.mapCoast } },
      {
        id: 'main-roads',
        type: 'line',
        source: TILES,
        'source-layer': 'transportation',
        minzoom: 7,
        filter: ['in', ['get', 'class'], ['literal', ['motorway', 'trunk', 'primary']]],
        paint: { 'line-color': colours.mapRoad, 'line-width': ['interpolate', ['linear'], ['zoom'], 7, 0.8, 14, 4] },
      },
      {
        id: 'minor-roads',
        type: 'line',
        source: TILES,
        'source-layer': 'transportation',
        minzoom: 11,
        filter: ['in', ['get', 'class'], ['literal', ['secondary', 'tertiary', 'minor', 'service', 'track']]],
        paint: { 'line-color': colours.mapRoad, 'line-width': ['interpolate', ['linear'], ['zoom'], 11, 0.6, 15, 2.5] },
      },
      // Around the reserves themselves, which are mostly walked
      {
        id: 'paths',
        type: 'line',
        source: TILES,
        'source-layer': 'transportation',
        minzoom: 13,
        filter: ['==', ['get', 'class'], 'path'],
        paint: { 'line-color': colours.mapCoast, 'line-width': 1.2, 'line-dasharray': [2, 1.5] },
      },
      placeLabels(theme, 'villages', ['==', ['get', 'class'], 'village'], 10, 13),
      placeLabels(theme, 'small-towns', ['==', ['get', 'class'], 'town'], 8, 13),
      placeLabels(theme, 'cities', ['==', ['get', 'class'], 'city'], 4, 14),
    ],
  }
}

/** A reserve's boundary: lightly filled, so what's inside still shows */
export const makeBoundaryPaint = (theme: Theme) => ({
  fill: { 'fill-color': theme.colours.seen, 'fill-opacity': 0.14 },
  line: { 'line-color': theme.colours.seen, 'line-width': 2.5 },
})
