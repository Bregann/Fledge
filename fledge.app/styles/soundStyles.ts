import { Theme } from '@/constants/theme'
import { StyleSheet } from 'react-native'

export const makeSoundStyles = (theme: Theme) => StyleSheet.create({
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
  timer: {
    fontFamily: theme.fonts.heading,
    fontSize: 23,
    fontVariant: ['tabular-nums'],
    color: theme.colours.text,
  },
  controls: {
    flexDirection: 'row',
    gap: 10,
  },
  control: {
    flex: 1,
    paddingHorizontal: 10,
  },

  // Getting the model
  download: {
    gap: 14,
    padding: 18,
    borderRadius: 18,
    backgroundColor: theme.colours.surface,
  },
  downloadTitle: {
    fontFamily: theme.fonts.heading,
    fontSize: 21,
    color: theme.colours.text,
  },
  bar: {
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
    backgroundColor: theme.colours.ringTrack,
  },
  barDone: {
    height: '100%',
    borderRadius: 5,
    backgroundColor: theme.colours.seen,
  },

  // The live picture
  picture: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: theme.colours.surface,
  },
  pictureNames: {
    height: 66,
    marginHorizontal: 12,
  },
  pictureName: {
    position: 'absolute',
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 14,
    lineHeight: 19,
    color: theme.colours.text,
  },

  // What's been heard
  card: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: theme.colours.surface,
  },
  bird: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingRight: 12,
  },
  birdDetails: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingLeft: 14,
    paddingVertical: 10,
  },
  pressed: {
    opacity: 0.75,
  },
  birdText: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  birdHeading: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    columnGap: 8,
  },
  birdName: {
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 17,
    color: theme.colours.text,
  },
  birdNew: {
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 14,
    color: theme.colours.fresh,
  },
  birdCalling: {
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 14,
    color: theme.colours.link,
  },
  birdSound: {
    fontFamily: theme.fonts.body,
    fontSize: 14,
    lineHeight: 19,
    color: theme.colours.muted,
  },
  add: {
    minWidth: 84,
    paddingHorizontal: 12,
  },
  onTrip: {
    maxWidth: 84,
    textAlign: 'center',
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 14,
    lineHeight: 18,
    color: theme.colours.muted,
  },
})
