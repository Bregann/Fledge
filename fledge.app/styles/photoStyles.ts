import { Theme } from '@/constants/theme'
import { StyleSheet } from 'react-native'

export const makePhotoStyles = (theme: Theme) => StyleSheet.create({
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

  // A grid of them
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 16,
    columnGap: 10,
  },
  tile: {
    gap: 6,
  },
  tileImage: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 14,
    backgroundColor: theme.colours.primarySoft,
  },
  tileCaption: {
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 16,
    color: theme.colours.text,
  },

  // One on its own
  frame: {
    width: '100%',
    alignSelf: 'center',
    borderRadius: 20,
    backgroundColor: theme.colours.primarySoft,
  },

  // Choosing one
  choices: {
    gap: 10,
  },

  // Saying which bird it is
  card: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: theme.colours.surface,
  },
  bird: {
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  birdChosen: {
    backgroundColor: theme.colours.primarySoft,
  },
  birdName: {
    flex: 1,
    minWidth: 0,
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 17,
    color: theme.colours.text,
  },
})
