import { Theme, eventColours } from '@/constants/theme'
import { StyleSheet } from 'react-native'

const RAIL_WIDTH = 88
const TAB_BAR_HEIGHT = 68

export const makeLayoutStyles = (theme: Theme) => StyleSheet.create({
  shell: {
    flex: 1,
    backgroundColor: theme.colours.background,
  },
  // So the page's blue carries on under the status bar
  shellEvent: {
    backgroundColor: eventColours.background,
  },
  shellRow: {
    flex: 1,
    flexDirection: 'row',
    minHeight: 0,
  },
  content: {
    flex: 1,
    minWidth: 0,
  },

  // Desktop rail
  rail: {
    width: RAIL_WIDTH,
    alignItems: 'center',
    gap: 8,
    paddingVertical: 20,
    borderRightWidth: 1,
    borderRightColor: theme.colours.border,
    backgroundColor: theme.colours.surface,
  },
  railSpacer: {
    flex: 1,
  },
  railButton: {
    width: 76,
    height: 64,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  railButtonActive: {
    backgroundColor: theme.colours.primarySoft,
  },

  // Phone tab bar
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: theme.colours.border,
    backgroundColor: theme.colours.surface,
  },
  tab: {
    flex: 1,
    height: TAB_BAR_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },

  navLabel: {
    fontFamily: theme.fonts.bodyMedium,
    fontSize: 13,
    color: theme.colours.muted,
  },
  navLabelActive: {
    fontFamily: theme.fonts.bodyBold,
    color: theme.colours.link,
  },

  // Pages
  page: {
    flex: 1,
    backgroundColor: theme.colours.background,
  },
  pageContent: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingBottom: 32,
    gap: 24,
  },
  pageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 20,
  },
  tabScene: {
    flex: 1,
  },
  // Web only: Android takes a tab's screen away itself
  tabSceneHidden: {
    ...({ visibility: 'hidden' } as object),
  },
  pageTitles: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  pageSubtitle: {
    fontFamily: theme.fonts.body,
    fontSize: 15,
    lineHeight: 21,
    color: theme.colours.muted,
  },
  pageTitle: {
    fontFamily: theme.fonts.heading,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -1,
    color: theme.colours.text,
  },
})
