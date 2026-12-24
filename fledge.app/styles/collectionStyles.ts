import { Theme } from '@/constants/theme'
import { StyleSheet } from 'react-native'

const CHART_VALUE_HEIGHT = 17
/** The tallest bar */
export const CHART_BAR_HEIGHT = 96
const CHART_HEIGHT = CHART_BAR_HEIGHT + CHART_VALUE_HEIGHT + 3

export const makeCollectionStyles = (theme: Theme) => StyleSheet.create({
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontFamily: theme.fonts.heading,
    fontSize: 23,
    letterSpacing: -0.3,
    color: theme.colours.text,
  },
  card: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: theme.colours.surface,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  itemPressed: {
    backgroundColor: theme.colours.primarySoft,
  },
  itemText: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  itemName: {
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 17,
    color: theme.colours.text,
  },
  itemDetail: {
    fontFamily: theme.fonts.body,
    fontSize: 14,
    lineHeight: 19,
    color: theme.colours.muted,
  },
  itemValue: {
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 17,
    color: theme.colours.text,
  },
  pressed: {
    opacity: 0.75,
  },

  // Stats
  years: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  year: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 15,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: theme.colours.border,
    backgroundColor: theme.colours.surface,
  },
  yearPicked: {
    borderColor: theme.colours.primary,
    backgroundColor: theme.colours.primary,
  },
  yearLabel: {
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 15,
    color: theme.colours.text,
  },
  yearLabelPicked: {
    color: theme.colours.onPrimary,
  },
  tiles: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  tile: {
    flexGrow: 1,
    flexBasis: 140,
    gap: 2,
    padding: 16,
    borderRadius: 16,
    backgroundColor: theme.colours.surface,
  },
  tileValue: {
    fontFamily: theme.fonts.heading,
    fontSize: 32,
    letterSpacing: -0.5,
    color: theme.colours.text,
  },
  tileLabel: {
    fontFamily: theme.fonts.bodyMedium,
    fontSize: 15,
    color: theme.colours.muted,
  },
  chartCard: {
    padding: 16,
  },
  chart: {
    flexDirection: 'row',
  },
  chartMonth: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  chartColumn: {
    alignSelf: 'stretch',
    height: CHART_HEIGHT,
    alignItems: 'center',
    justifyContent: 'flex-end',
    borderBottomWidth: 1,
    borderBottomColor: theme.colours.fieldBorder,
  },
  chartBar: {
    width: 18,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    backgroundColor: theme.colours.seen,
  },
  chartValue: {
    marginBottom: 3,
    fontFamily: theme.fonts.bodyMedium,
    fontSize: 13,
    lineHeight: CHART_VALUE_HEIGHT,
    color: theme.colours.text,
  },
  chartLabel: {
    fontFamily: theme.fonts.body,
    fontSize: 13,
    color: theme.colours.muted,
  },
  ringCount: {
    fontFamily: theme.fonts.heading,
    fontSize: 20,
    color: theme.colours.text,
  },
})
