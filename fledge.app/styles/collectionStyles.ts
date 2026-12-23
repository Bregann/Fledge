import { Theme } from '@/constants/theme'
import { StyleSheet } from 'react-native'

export const makeCollectionStyles = (theme: Theme) => StyleSheet.create({
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontFamily: theme.fonts.heading,
    fontSize: 23,
    letterSpacing: -0.3,
    color: theme.colours.text,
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
})
