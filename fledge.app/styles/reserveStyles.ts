import { Theme } from '@/constants/theme'
import { StyleSheet } from 'react-native'

export const makeReserveStyles = (theme: Theme) => StyleSheet.create({
  name: {
    fontFamily: theme.fonts.heading,
    fontSize: 27,
    lineHeight: 31,
    letterSpacing: -0.5,
    color: theme.colours.text,
  },
  subtitle: {
    fontFamily: theme.fonts.body,
    fontSize: 15,
    color: theme.colours.muted,
  },

  // Adding and changing one
  form: {
    gap: 16,
  },
  areas: {
    gap: 10,
  },
  area: {
    minHeight: 60,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: theme.colours.border,
    backgroundColor: theme.colours.surface,
  },
  areaSelected: {
    borderColor: theme.colours.link,
    backgroundColor: theme.colours.primarySoft,
  },
  areaAdded: {
    borderStyle: 'dashed',
  },
  roughNote: {
    fontFamily: theme.fonts.body,
    fontSize: 15,
    lineHeight: 21,
    color: theme.colours.muted,
  },

  // List
  listContent: {
    paddingVertical: 8,
  },
  listAdd: {
    marginHorizontal: 20,
    marginVertical: 12,
  },
  listHeading: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    fontFamily: theme.fonts.heading,
    fontSize: 22,
    letterSpacing: -0.4,
    color: theme.colours.text,
  },
  listItem: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  listItemPressed: {
    backgroundColor: theme.colours.primarySoft,
  },
  listItemText: {
    flex: 1,
    minWidth: 0,
  },
  listItemName: {
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 16,
    color: theme.colours.text,
  },
  listItemCounty: {
    fontFamily: theme.fonts.body,
    fontSize: 14,
    color: theme.colours.muted,
  },
  listItemDistance: {
    fontFamily: theme.fonts.body,
    fontSize: 14,
    color: theme.colours.muted,
  },

  // Under the map on a phone. Pulled up so its round corners sit on the map
  sheet: {
    marginTop: -22,
    padding: 16,
    gap: 14,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    backgroundColor: theme.colours.surface,
  },
  sheetHeader: {
    flexDirection: 'row',
    gap: 12,
  },
  sheetTotal: {
    fontFamily: theme.fonts.body,
    fontSize: 15,
    lineHeight: 31,
    color: theme.colours.muted,
  },
  sheetCount: {
    fontFamily: theme.fonts.heading,
    fontSize: 27,
    color: theme.colours.link,
  },
  sheetTitle: {
    flex: 1,
    gap: 2,
  },

  // Beside the map on a wide screen
  panel: {
    padding: 24,
    gap: 20,
  },
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepScroll: {
    flexGrow: 0,
    flexShrink: 1,
  },
  step: {
    padding: 20,
    gap: 16,
  },
  stepFooter: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
  },
  panelName: {
    flex: 1,
  },

  // Details
  details: {
    gap: 16,
  },
  facts: {
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colours.border,
    backgroundColor: theme.colours.surface,
  },
  fact: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    columnGap: 16,
    paddingVertical: 12,
  },
  factLabel: {
    fontFamily: theme.fonts.body,
    fontSize: 15,
    color: theme.colours.muted,
  },
  factValue: {
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 15,
    color: theme.colours.text,
  },
  links: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  link: {
    flexGrow: 1,
  },
  boundaryMap: {
    height: 260,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: theme.colours.mapLand,
  },
  boundaryMapCanvas: {
    flex: 1,
  },
})
