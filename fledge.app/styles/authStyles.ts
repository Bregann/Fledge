import { Theme } from '@/constants/theme'
import { StyleSheet } from 'react-native'

export const makeAuthStyles = (theme: Theme) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colours.background,
  },
  scroll: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  scrollDesktop: {
    justifyContent: 'center',
    paddingTop: 24,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    gap: 22,
  },
  // On a phone the photo runs off the top of the screen
  photo: {
    alignSelf: 'center',
    marginTop: -96,
  },
  photoDesktop: {
    alignSelf: 'center',
  },
  brand: {
    alignItems: 'center',
    gap: 4,
  },
  wordmark: {
    fontFamily: theme.fonts.heading,
    fontSize: 52,
    lineHeight: 56,
    letterSpacing: -2,
    color: theme.colours.text,
  },
  tagline: {
    fontFamily: theme.fonts.body,
    fontSize: 17,
    color: theme.colours.muted,
    textAlign: 'center',
  },
  form: {
    gap: 22,
  },
  fields: {
    gap: 14,
  },
  error: {
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 15,
    color: theme.colours.error,
  },
  credit: {
    paddingVertical: 4,
    fontFamily: theme.fonts.body,
    fontSize: 13,
    color: theme.colours.muted,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
})
