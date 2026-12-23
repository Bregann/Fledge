import { Theme } from '@/constants/theme'
import { StyleSheet } from 'react-native'

export const makeAccountStyles = (theme: Theme) => StyleSheet.create({
  panel: {
    padding: 20,
    gap: 24,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: theme.colours.border,
    backgroundColor: theme.colours.surface,
  },
  section: {
    gap: 8,
  },
  label: {
    fontFamily: theme.fonts.bodyMedium,
    fontSize: 15,
    color: theme.colours.muted,
  },
  username: {
    fontFamily: theme.fonts.heading,
    fontSize: 26,
    letterSpacing: -0.5,
    color: theme.colours.text,
  },
})
