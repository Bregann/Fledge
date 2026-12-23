import { Theme } from '@/constants/theme'
import { StyleSheet } from 'react-native'

const BUTTON_SIZE = 44

export const makeTripStyles = (theme: Theme) => StyleSheet.create({
  pressed: {
    opacity: 0.75,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontFamily: theme.fonts.heading,
    fontSize: 23,
    letterSpacing: -0.3,
    color: theme.colours.text,
  },
  hint: {
    fontFamily: theme.fonts.body,
    fontSize: 15,
    lineHeight: 21,
    color: theme.colours.muted,
  },
  card: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: theme.colours.surface,
  },
  startRow: {
    flexDirection: 'row',
    gap: 8,
  },
  startLocate: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: theme.colours.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colours.surface,
  },

  // A bird to tick
  bird: {
    minHeight: 66,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 7,
    paddingLeft: 12,
    paddingRight: 8,
  },
  birdText: {
    flex: 1,
    minWidth: 0,
    minHeight: BUTTON_SIZE,
    justifyContent: 'center',
    gap: 1,
  },
  birdName: {
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 17,
    lineHeight: 21,
    color: theme.colours.text,
  },
  birdNew: {
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 14,
    color: theme.colours.fresh,
  },
  birdTip: {
    fontFamily: theme.fonts.body,
    fontSize: 14,
    lineHeight: 19,
    color: theme.colours.muted,
  },
  birdMethodChange: {
    color: theme.colours.link,
    textDecorationLine: 'underline',
  },
  counter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  round: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButton: {
    backgroundColor: theme.colours.primarySoft,
  },
  addButtonTicked: {
    backgroundColor: theme.colours.primary,
  },
  count: {
    minWidth: BUTTON_SIZE,
    height: BUTTON_SIZE,
    padding: 0,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    fontFamily: theme.fonts.heading,
    fontSize: 20,
    textAlign: 'center',
    color: theme.colours.text,
    // The border shows focus, so the web's own focus ring is turned off
    ...({ outlineStyle: 'none' } as object),
  },
  countFocused: {
    borderColor: theme.colours.link,
  },

  // A trip in a list
  trip: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  tripPressed: {
    backgroundColor: theme.colours.primarySoft,
  },
  tripText: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  tripName: {
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 17,
    color: theme.colours.text,
  },
  tripWhen: {
    fontFamily: theme.fonts.body,
    fontSize: 14,
    lineHeight: 19,
    color: theme.colours.muted,
  },
  tripCount: {
    fontFamily: theme.fonts.body,
    fontSize: 15,
    color: theme.colours.muted,
  },

  unsureAction: {
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 15,
    color: theme.colours.link,
  },

  // What was found on one
  foundGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 16,
  },
  found: {
    width: 86,
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 3,
  },
  foundName: {
    fontFamily: theme.fonts.bodyMedium,
    fontSize: 13,
    lineHeight: 16,
    textAlign: 'center',
    color: theme.colours.text,
  },
  foundCount: {
    fontFamily: theme.fonts.body,
    fontSize: 13,
    textAlign: 'center',
    color: theme.colours.muted,
  },

  // Waiting to be sent
  status: {
    padding: 14,
    borderRadius: 14,
    backgroundColor: theme.colours.primarySoft,
  },
  statusText: {
    fontFamily: theme.fonts.body,
    fontSize: 15,
    lineHeight: 21,
    color: theme.colours.text,
  },
})
