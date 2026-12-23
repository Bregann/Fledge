import { Theme } from '@/constants/theme'
import { StyleSheet } from 'react-native'

export const makeCreditsStyles = (theme: Theme) => StyleSheet.create({
  section: {
    gap: 8,
  },
  title: {
    fontFamily: theme.fonts.heading,
    fontSize: 23,
    letterSpacing: -0.3,
    color: theme.colours.text,
  },
  intro: {
    fontFamily: theme.fonts.body,
    fontSize: 15,
    lineHeight: 21,
    color: theme.colours.muted,
  },
  card: {
    marginTop: 4,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: theme.colours.surface,
  },
  item: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  itemPressed: {
    backgroundColor: theme.colours.primarySoft,
  },
  itemText: {
    flex: 1,
    minWidth: 0,
  },
  itemTitle: {
    fontFamily: theme.fonts.bodyMedium,
    fontSize: 15,
    color: theme.colours.text,
  },
  itemDetail: {
    fontFamily: theme.fonts.body,
    fontSize: 14,
    color: theme.colours.muted,
  },
})
