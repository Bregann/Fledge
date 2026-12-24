import { Theme } from '@/constants/theme'
import { StyleSheet } from 'react-native'

/** Markers are placed by their middles, so the map needs their sizes */
export const PIN_SIZE = 44
export const CLUSTER_SIZE = 48
export const POSITION_DOT_SIZE = 20

const PANEL_WIDTH = 420

export const makeMapStyles = (theme: Theme) => StyleSheet.create({
  pressed: {
    opacity: 0.75,
  },

  // The page
  screen: {
    flex: 1,
    backgroundColor: theme.colours.background,
  },
  screenDesktop: {
    flexDirection: 'row',
  },
  mapArea: {
    flex: 1,
    minHeight: 0,
    minWidth: 0,
    backgroundColor: theme.colours.mapSea,
  },
  sidePanel: {
    width: PANEL_WIDTH,
    borderLeftWidth: 1,
    borderLeftColor: theme.colours.border,
  },
  // Search and what it finds, over the map
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    padding: 16,
    gap: 10,
    pointerEvents: 'box-none',
  },
  overlayDesktop: {
    maxWidth: 440,
    padding: 24,
  },
  results: {
    maxHeight: 360,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: theme.colours.border,
    backgroundColor: theme.colours.background,
    overflow: 'hidden',
  },

  // Search
  searchBar: {
    flexDirection: 'row',
    gap: 8,
  },
  floatingButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: theme.colours.border,
    backgroundColor: theme.colours.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Filters, which run off the edge of a narrow phone
  filters: {
    flexGrow: 0,
    marginHorizontal: -16,
  },
  filterList: {
    gap: 8,
    paddingHorizontal: 16,
  },
  filter: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: theme.colours.border,
    backgroundColor: theme.colours.surface,
  },
  filterOn: {
    borderColor: theme.colours.text,
    backgroundColor: theme.colours.text,
  },
  filterLabel: {
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 14,
    color: theme.colours.text,
  },
  filterLabelOn: {
    color: theme.colours.background,
  },
  noneShown: {
    alignSelf: 'flex-start',
    maxWidth: 440,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colours.border,
    backgroundColor: theme.colours.surface,
  },
  noneShownText: {
    fontFamily: theme.fonts.body,
    fontSize: 15,
    lineHeight: 21,
    color: theme.colours.text,
  },

  // Pins
  pin: {
    width: 96,
    alignItems: 'center',
    gap: 1,
  },
  pinDisc: {
    width: PIN_SIZE,
    height: PIN_SIZE,
    padding: 3,
    borderRadius: PIN_SIZE / 2,
    backgroundColor: theme.colours.surface,
  },
  pinDiscSelected: {
    backgroundColor: theme.colours.primary,
  },
  pinDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: theme.colours.link,
  },
  pinDotSelected: {
    backgroundColor: theme.colours.onPrimary,
  },
  pinLabel: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    overflow: 'hidden',
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 13,
    lineHeight: 15,
    textAlign: 'center',
    color: theme.colours.text,
    backgroundColor: theme.colours.mapLand,
  },
  pinLabelSelected: {
    fontFamily: theme.fonts.bodyBold,
  },
  cluster: {
    width: CLUSTER_SIZE,
    height: CLUSTER_SIZE,
    borderRadius: CLUSTER_SIZE / 2,
    borderWidth: 3,
    borderColor: theme.colours.surface,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colours.primary,
  },
  clusterCount: {
    fontFamily: theme.fonts.heading,
    fontSize: 17,
    color: theme.colours.onPrimary,
  },
  positionDot: {
    width: POSITION_DOT_SIZE,
    height: POSITION_DOT_SIZE,
    borderRadius: POSITION_DOT_SIZE / 2,
    borderWidth: 4,
    borderColor: theme.colours.surface,
    backgroundColor: theme.colours.text,
  },

  // Adding a reserve: the cross that marks the place, in the middle of the map
  cross: {
    position: 'absolute',
    inset: 0,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  crossDisc: {
    width: PIN_SIZE,
    height: PIN_SIZE,
    borderRadius: PIN_SIZE / 2,
    borderWidth: 3,
    borderColor: theme.colours.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapButton: {
    position: 'absolute',
    top: 16,
    right: 16,
  },
  // What to do next, under the map on a phone and beside it on a wide screen
  step: {
    maxHeight: '62%',
    marginTop: -22,
    overflow: 'hidden',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    backgroundColor: theme.colours.surface,
  },
  stepDesktop: {
    width: PANEL_WIDTH,
    backgroundColor: theme.colours.surface,
    borderLeftWidth: 1,
    borderLeftColor: theme.colours.border,
  },

  // Credits
  attribution: {
    position: 'absolute',
    right: 0,
    flexDirection: 'row',
  },
  // Tall enough to tap, with the map showing above the words
  attributionLink: {
    minHeight: 44,
    justifyContent: 'flex-end',
  },
  attributionText: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    backgroundColor: theme.colours.mapLand,
    fontFamily: theme.fonts.body,
    fontSize: 13,
    color: theme.colours.mapLabel,
  },
})
