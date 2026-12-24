import { BadgeLevel } from '@/interfaces/BadgeLevel'
import { BirdColour } from '@/interfaces/api/birds/BirdTraits'

/**
 * Every colour in the app lives in this file. They come from the kingfisher logo, and the main ones are in docs/BRIEF.md.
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
  /** Wing blue: main buttons */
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
    background: '#E6F5F3',
    surface: '#FFFFFF',
    text: '#0B1F2A',
    muted: '#3F5F69',
    border: '#BFDBDA',
    fieldBorder: '#76969C',
    primary: '#075B86',
    onPrimary: '#FFFFFF',
    link: '#075B86',
    primarySoft: '#CDEBEE',
    seen: '#075B86',
    photographed: '#C9430F',
    onPhotographed: '#FFFFFF',
    fresh: '#B33A0A',
    heard: '#2496C4',
    missing: '#8FB1B4',
    chartBar: '#539FBD',
    segmentTrack: '#CBE4E3',
    segmentSelected: '#FFFFFF',
    error: '#A8201A',
    ringTrack: '#C3DDDD',
    ringTrackSelected: '#6DBEDD',
    mapLand: '#F4F8F1',
    mapSea: '#B3DEE3',
    mapCoast: '#7DBAC3',
    mapTown: '#DDE6E0',
    mapWood: '#D6EAD1',
    mapWetland: '#CBE8E1',
    mapRiver: '#7FC5D1',
    mapRoad: '#D0DCD8',
    mapLabel: '#3F5F69',
  },
  dark: {
    background: '#071B22',
    surface: '#102B35',
    text: '#E4F4F4',
    muted: '#9DBCC1',
    border: '#24464F',
    fieldBorder: '#6A8C93',
    primary: '#0C6A99',
    onPrimary: '#FFFFFF',
    link: '#74D6F0',
    primarySoft: '#164250',
    seen: '#2CB9E3',
    photographed: '#F58238',
    onPhotographed: '#071B22',
    fresh: '#F58238',
    heard: '#BDEFFA',
    missing: '#6A8C93',
    chartBar: '#4A7986',
    segmentTrack: '#183A45',
    segmentSelected: '#33616D',
    error: '#FF9B92',
    ringTrack: '#385962',
    ringTrackSelected: '#62C4E0',
    mapLand: '#17323A',
    mapSea: '#0A2129',
    mapCoast: '#2F5A64',
    mapTown: '#21414A',
    mapWood: '#1D3F36',
    mapWetland: '#184046',
    mapRiver: '#2A6270',
    mapRoad: '#2D545E',
    mapLabel: '#9DBCC1',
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

/** The badges for a reserve's collection, the same in both themes */
export const badgeColours: Record<BadgeLevel, string> = {
  Bronze: '#A8622F',
  Silver: '#6C7D86',
  Gold: '#A87400',
}

/** The feathers and the line around the edge of a badge */
export const badgeMarkColour = '#FFFFFF'

/** The full blue page for a new bird, the same in both themes */
export const eventColours = {
  background: '#07527B',
  text: '#FFFFFF',
  muted: '#CFEFF5',
  /** What's new: the last part of the ring, and the words above the name */
  fresh: '#FFC08F',
  ringTrack: '#26719A',
  segmentTrack: '#053A58',
  button: '#FFFFFF',
  photoButton: '#C9430F',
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
