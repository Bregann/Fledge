import { Theme } from '@/constants/theme'
import { StyleSheet } from 'react-native'

export const makeIdentifyStyles = (theme: Theme) => StyleSheet.create({
  pressed: {
    opacity: 0.75,
  },
  section: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  sectionTitle: {
    flexShrink: 1,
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
  textButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  textButtonLabel: {
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 15,
    color: theme.colours.link,
  },

  // The way in, on a trip
  banner: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 18,
    backgroundColor: theme.colours.photographed,
  },
  bannerText: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  bannerTitle: {
    fontFamily: theme.fonts.heading,
    fontSize: 21,
    color: theme.colours.onPhotographed,
  },
  bannerHint: {
    fontFamily: theme.fonts.bodyMedium,
    fontSize: 15,
    color: theme.colours.onPhotographed,
  },

  // The questions
  questions: {
    gap: 22,
  },
  question: {
    gap: 10,
  },
  questionTitle: {
    fontFamily: theme.fonts.bodyBold,
    fontSize: 16,
    color: theme.colours.text,
  },
  choices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  choice: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 15,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: theme.colours.border,
    backgroundColor: theme.colours.surface,
  },
  choicePicked: {
    borderColor: theme.colours.primary,
    backgroundColor: theme.colours.primary,
  },
  choiceLabel: {
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 15,
    color: theme.colours.text,
  },
  choiceLabelPicked: {
    color: theme.colours.onPrimary,
  },
  dot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: theme.colours.fieldBorder,
  },
  sizes: {
    flexDirection: 'row',
    gap: 8,
  },
  size: {
    flex: 1,
    minWidth: 0,
    height: 92,
    flexDirection: 'column',
    justifyContent: 'flex-end',
    gap: 7,
    paddingHorizontal: 2,
    paddingBottom: 10,
    borderRadius: 14,
  },

  // What fits
  match: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  rowPressed: {
    backgroundColor: theme.colours.primarySoft,
  },
  matchText: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  matchName: {
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 17,
    color: theme.colours.text,
  },
  matchTip: {
    fontFamily: theme.fonts.body,
    fontSize: 14,
    lineHeight: 19,
    color: theme.colours.muted,
  },
  matchNew: {
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 14,
    color: theme.colours.fresh,
  },

  // Two birds side by side
  pairPhotos: {
    flexDirection: 'row',
    gap: 3,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
  pairPhoto: {
    flex: 1,
    aspectRatio: 1,
    backgroundColor: theme.colours.primarySoft,
  },
  comparison: {
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: theme.colours.surface,
  },
  credits: {
    flexDirection: 'row',
    gap: 18,
    paddingHorizontal: 16,
  },
  pairCredit: {
    flex: 1,
    alignItems: 'flex-start',
  },
  columns: {
    flexDirection: 'row',
    gap: 18,
  },
  pair: {
    flexDirection: 'row',
    gap: 10,
  },
  pairButton: {
    flex: 1,
    paddingHorizontal: 10,
  },
  names: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 14,
  },
  pairName: {
    flex: 1,
    fontFamily: theme.fonts.heading,
    fontSize: 21,
    color: theme.colours.text,
  },
  check: {
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  firstCheck: {
    backgroundColor: theme.colours.primary,
  },
  checkWhat: {
    fontFamily: theme.fonts.bodyBold,
    fontSize: 14,
    color: theme.colours.muted,
  },
  checkText: {
    flex: 1,
    fontFamily: theme.fonts.body,
    fontSize: 16,
    lineHeight: 22,
    color: theme.colours.text,
  },
  onFirstCheck: {
    color: theme.colours.onPrimary,
  },
  note: {
    paddingHorizontal: 16,
    paddingTop: 2,
    paddingBottom: 18,
  },
})
