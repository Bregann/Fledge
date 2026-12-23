import { Theme, eventColours } from '@/constants/theme'
import { StyleSheet } from 'react-native'

export const makeGameStyles = (theme: Theme) => StyleSheet.create({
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
  ringCount: {
    fontFamily: theme.fonts.heading,
    fontSize: 20,
    color: theme.colours.text,
  },

  // A reserve's badge
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  badgeText: {
    flexShrink: 1,
    fontFamily: theme.fonts.bodyMedium,
    fontSize: 16,
    lineHeight: 22,
    color: theme.colours.text,
  },

  // What a trip did
  progress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  progressCount: {
    fontFamily: theme.fonts.heading,
    fontSize: 38,
    lineHeight: 40,
    letterSpacing: -1,
    color: theme.colours.text,
  },
  progressTotal: {
    fontFamily: theme.fonts.bodyMedium,
    fontSize: 14,
    color: theme.colours.text,
  },
  progressText: {
    flex: 1,
    alignItems: 'flex-start',
    gap: 8,
  },
  gain: {
    fontFamily: theme.fonts.body,
    fontSize: 17,
    lineHeight: 25,
    color: theme.colours.text,
  },

  // The full blue page
  eventPage: {
    flex: 1,
    backgroundColor: eventColours.background,
  },
  eventContent: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingTop: 28,
    paddingBottom: 20,
    gap: 12,
  },
  event: {
    alignItems: 'center',
    gap: 20,
    backgroundColor: eventColours.background,
  },
  eventBadge: {
    position: 'absolute',
    right: 6,
    bottom: -4,
    padding: 5,
    borderRadius: 47,
    backgroundColor: eventColours.background,
  },
  eventText: {
    alignItems: 'center',
    gap: 5,
  },
  eventNew: {
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 16,
    textAlign: 'center',
    color: eventColours.fresh,
  },
  eventName: {
    fontFamily: theme.fonts.heading,
    fontSize: 42,
    lineHeight: 45,
    letterSpacing: -1.2,
    textAlign: 'center',
    color: eventColours.text,
  },
  eventEarned: {
    fontFamily: theme.fonts.bodyBold,
    fontSize: 18,
    lineHeight: 25,
    textAlign: 'center',
    color: eventColours.text,
  },
  eventDetail: {
    fontFamily: theme.fonts.body,
    fontSize: 16,
    lineHeight: 22,
    textAlign: 'center',
    color: eventColours.text,
  },
  eventMethod: {
    alignSelf: 'stretch',
    gap: 10,
  },
  eventHint: {
    marginBottom: 4,
    fontFamily: theme.fonts.body,
    fontSize: 15,
    lineHeight: 21,
    textAlign: 'center',
    color: eventColours.muted,
  },
})
