import { Theme } from '@/constants/theme'
import { StyleSheet } from 'react-native'

const CHART_HEIGHT = 96

export const makeBirdStyles = (theme: Theme) => StyleSheet.create({
  pressed: {
    opacity: 0.75,
  },

  // Photos
  photoClip: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: theme.colours.primarySoft,
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  photoInitial: {
    fontFamily: theme.fonts.heading,
    color: theme.colours.link,
  },
  photoMissing: {
    padding: 4,
    borderWidth: 3,
    borderStyle: 'dashed',
    borderColor: theme.colours.missing,
  },
  photoPhotographed: {
    padding: 4,
    borderWidth: 3,
    borderColor: theme.colours.photographed,
  },
  photoSeen: {
    padding: 4,
    borderWidth: 3,
    borderColor: theme.colours.seen,
  },
  photoHeard: {
    padding: 4,
    borderWidth: 3,
    borderStyle: 'dotted',
    borderColor: theme.colours.seen,
  },
  badgeOnPhoto: {
    position: 'absolute',
    right: -5,
    bottom: -4,
  },
  badge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgePhotographed: {
    borderColor: theme.colours.surface,
    backgroundColor: theme.colours.photographed,
  },
  badgeSeen: {
    borderColor: theme.colours.surface,
    backgroundColor: theme.colours.primary,
  },
  badgeHeard: {
    borderColor: theme.colours.seen,
    backgroundColor: theme.colours.surface,
  },
  photoGrey: {
    // Not the array form, which react-native-web leaves out
    filter: 'grayscale(1)',
  },

  // Sections of a page
  sections: {
    gap: 28,
  },
  section: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitles: {
    flex: 1,
    gap: 2,
  },
  sectionTitle: {
    fontFamily: theme.fonts.heading,
    fontSize: 23,
    letterSpacing: -0.3,
    color: theme.colours.text,
  },
  sectionHint: {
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
  making: {
    alignSelf: 'center',
    maxWidth: 320,
    fontFamily: theme.fonts.body,
    fontSize: 15,
    lineHeight: 21,
    color: theme.colours.muted,
    textAlign: 'center',
  },

  // Likely birds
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
  itemTip: {
    fontFamily: theme.fonts.body,
    fontSize: 14,
    lineHeight: 19,
    color: theme.colours.muted,
  },
  likelihood: {
    width: 74,
    gap: 5,
  },
  likelihoodLabel: {
    fontFamily: theme.fonts.body,
    fontSize: 13,
    color: theme.colours.muted,
  },
  likelihoodTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    backgroundColor: theme.colours.ringTrack,
  },
  likelihoodBar: {
    height: 6,
    borderRadius: 3,
    backgroundColor: theme.colours.seen,
  },

  // Collection
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 18,
  },
  tile: {
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 3,
  },
  tileName: {
    fontFamily: theme.fonts.bodyMedium,
    fontSize: 13,
    lineHeight: 16,
    color: theme.colours.text,
    textAlign: 'center',
  },

  // Progress
  progress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  progressCount: {
    fontFamily: theme.fonts.heading,
    fontSize: 44,
    lineHeight: 46,
    letterSpacing: -1,
    color: theme.colours.text,
  },
  progressTotal: {
    fontFamily: theme.fonts.bodyMedium,
    fontSize: 14,
    color: theme.colours.text,
  },
  progressKey: {
    flex: 1,
    gap: 9,
  },
  progressKeyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  progressDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  progressDotPhotographed: {
    backgroundColor: theme.colours.photographed,
  },
  progressDotSeen: {
    backgroundColor: theme.colours.seen,
  },
  progressDotHeard: {
    backgroundColor: theme.colours.heard,
  },
  progressDotMissing: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: theme.colours.fieldBorder,
  },
  progressKeyText: {
    fontFamily: theme.fonts.body,
    fontSize: 16,
    color: theme.colours.text,
  },
  progressKeyNumber: {
    fontFamily: theme.fonts.bodyBold,
  },


  // One bird
  scientificName: {
    marginTop: -20,
    marginBottom: 14,
    marginLeft: 56,
    fontFamily: theme.fonts.body,
    fontSize: 16,
    fontStyle: 'italic',
    color: theme.colours.muted,
  },
  largePhoto: {
    width: '100%',
    maxWidth: 420,
    aspectRatio: 1,
    alignSelf: 'center',
    borderRadius: 20,
    backgroundColor: theme.colours.primarySoft,
  },
  credit: {
    minHeight: 44,
    alignSelf: 'center',
    justifyContent: 'center',
  },
  creditText: {
    fontFamily: theme.fonts.body,
    fontSize: 14,
    color: theme.colours.muted,
    textDecorationLine: 'underline',
  },
  description: {
    gap: 6,
    padding: 16,
  },
  descriptionTip: {
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 17,
    lineHeight: 23,
    color: theme.colours.text,
  },
  descriptionLabel: {
    fontFamily: theme.fonts.bodySemiBold,
  },
  descriptionText: {
    fontFamily: theme.fonts.body,
    fontSize: 16,
    lineHeight: 24,
    color: theme.colours.text,
  },

  // The year
  chartCard: {
    gap: 12,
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
    width: 18,
    height: CHART_HEIGHT,
    justifyContent: 'flex-end',
    borderBottomWidth: 1,
    borderBottomColor: theme.colours.fieldBorder,
  },
  chartBar: {
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    backgroundColor: theme.colours.chartBar,
  },
  chartBarCurrent: {
    backgroundColor: theme.colours.seen,
  },
  chartLabel: {
    fontFamily: theme.fonts.body,
    fontSize: 13,
    color: theme.colours.muted,
  },
  chartLabelCurrent: {
    fontFamily: theme.fonts.bodyBold,
    color: theme.colours.text,
  },
  source: {
    fontFamily: theme.fonts.body,
    fontSize: 13,
    lineHeight: 18,
    color: theme.colours.muted,
  },
})
