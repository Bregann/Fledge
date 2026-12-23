import { BadgeLevel } from '@/interfaces/BadgeLevel'
import { BirdColour } from '@/interfaces/api/birds/BirdTraits'

/**
 * Every colour in the app lives in this file. They come from the design canvas and the tokens in docs/BRIEF.md.
 * Light is the default, so it can be read outdoors in daylight.
 */

export type ThemeName = 'light' | 'dark'

/** What someone picks: a fixed theme, or whichever one their device is using */
export type ThemePreference = ThemeName | 'system'

interface ThemeColours {
  background: string
  /** Cards, sheets, fields and the navigation */
  surface: string
  text: string
  muted: string
  border: string
  /** Text field outlines, which need more contrast than a card's edge */
  fieldBorder: string
  /** River blue: main buttons */
  primary: string
  onPrimary: string
  /** Links, the selected tab and anything else coloured on the page rather than filled */
  link: string
  /** Behind the selected navigation button and quiet buttons */
  primarySoft: string
  /** A bird you've seen: the solid ring */
  seen: string
  /** Breast orange: a bird you've photographed */
  photographed: string
  /** On a disc of it */
  onPhotographed: string
  /** The same as small text, for a bird that's new */
  fresh: string
  /** The part of a progress ring that's only been heard */
  heard: string
  /** A bird you haven't found: the dashed ring */
  missing: string
  /** A chart's other bars, beside one in `seen` */
  chartBar: string
  /** Segmented controls */
  segmentTrack: string
  segmentSelected: string
  error: string
  /** The unfilled part of a progress ring, and the same on a filled pin */
  ringTrack: string
  ringTrackSelected: string

  // The map itself (see helpers/ui/mapStyle)
  mapLand: string
  mapSea: string
  mapCoast: string
  mapTown: string
  mapWood: string
  mapWetland: string
  mapRiver: string
  mapRoad: string
  mapLabel: string
}

export const themeColours: Record<ThemeName, ThemeColours> = {
  light: {
    background: '#E9F0F2',
    surface: '#FFFFFF',
    text: '#0E1F26',
    muted: '#465D66',
    border: '#C6D4D9',
    fieldBorder: '#8CA2AB',
    primary: '#00587A',
    onPrimary: '#FFFFFF',
    link: '#00587A',
    primarySoft: '#D5E6ED',
    seen: '#00587A',
    photographed: '#C24500',
    onPhotographed: '#FFFFFF',
    fresh: '#B34000',
    heard: '#3F8FAE',
    missing: '#9DB1B9',
    chartBar: '#6A9DB3',
    segmentTrack: '#D3DFE4',
    segmentSelected: '#FFFFFF',
    error: '#A8201A',
    ringTrack: '#CBD9DE',
    ringTrackSelected: '#7FB2C6',
    mapLand: '#F3F6F2',
    mapSea: '#BFD8E1',
    mapCoast: '#8FB4C2',
    mapTown: '#DCE3E0',
    mapWood: '#DFEADB',
    mapWetland: '#D9E8E6',
    mapRiver: '#9CC3D1',
    mapRoad: '#D3DAD8',
    mapLabel: '#465D66',
  },
  dark: {
    background: '#0A181F',
    surface: '#13272F',
    text: '#E6F0F3',
    muted: '#A3B8C0',
    border: '#2A424C',
    fieldBorder: '#6F8791',
    primary: '#006389',
    onPrimary: '#FFFFFF',
    link: '#7CC7E3',
    primarySoft: '#1C3B49',
    seen: '#4FB0D6',
    photographed: '#F2743A',
    onPhotographed: '#0A181F',
    fresh: '#F2743A',
    heard: '#C3E4F0',
    missing: '#6F8791',
    chartBar: '#557480',
    segmentTrack: '#1C333D',
    segmentSelected: '#3A5661',
    error: '#FF9B92',
    ringTrack: '#4A6570',
    ringTrackSelected: '#6FB3CD',
    mapLand: '#1B2E36',
    mapSea: '#0C1E27',
    mapCoast: '#36555F',
    mapTown: '#263C45',
    mapWood: '#1F3734',
    mapWetland: '#1C3840',
    mapRiver: '#2F5563',
    mapRoad: '#33505B',
    mapLabel: '#A3B8C0',
  },
}

/** Dots beside the names of birds' colours, the same in both themes */
export const birdColours: Record<BirdColour, string> = {
  Black: '#1C1C1E',
  White: '#FFFFFF',
  Brown: '#7A5230',
  Grey: '#8E979B',
  Orange: '#D9531E',
  Yellow: '#EFC62F',
  Green: '#4E8A3E',
  Blue: '#2F7FC1',
}

/** The badges for a reserve's collection, the same in both themes. The feathers on them are white */
export const badgeColours: Record<BadgeLevel, string> = {
  Bronze: '#A8622F',
  Silver: '#6C7D86',
  Gold: '#A87400',
}

/** The full blue page for a new bird, the same in both themes */
export const eventColours = {
  background: '#00587A',
  text: '#FFFFFF',
  muted: '#D3E8F0',
  /** What's new: the last part of the ring, and the words above the name */
  fresh: '#FFC59B',
  ringTrack: '#2F7793',
  segmentTrack: '#003F58',
  button: '#FFFFFF',
  photoButton: '#C24500',
}

export const fonts = {
  heading: 'FamiljenGrotesk_700Bold',
  body: 'Figtree_400Regular',
  bodyMedium: 'Figtree_500Medium',
  bodySemiBold: 'Figtree_600SemiBold',
  bodyBold: 'Figtree_700Bold',
}

export interface Theme {
  name: ThemeName
  colours: ThemeColours
  fonts: typeof fonts
}

export const defaultThemePreference: ThemePreference = 'light'

export const themes: Record<ThemeName, Theme> = {
  light: { name: 'light', colours: themeColours.light, fonts },
  dark: { name: 'dark', colours: themeColours.dark, fonts },
}
