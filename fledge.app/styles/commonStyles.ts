import { Theme, eventColours } from '@/constants/theme'
import { StyleSheet } from 'react-native'

export const makeCommonStyles = (theme: Theme) => StyleSheet.create({
  pressed: {
    opacity: 0.75,
  },
  disabled: {
    opacity: 0.45,
  },

  // Buttons
  button: {
    minHeight: 48,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  buttonLarge: {
    minHeight: 54,
    borderRadius: 27,
  },
  buttonPrimary: {
    backgroundColor: theme.colours.primary,
  },
  buttonSoft: {
    backgroundColor: theme.colours.primarySoft,
  },
  buttonEvent: {
    backgroundColor: eventColours.photoButton,
  },
  buttonEventPlain: {
    backgroundColor: eventColours.button,
  },
  buttonLabel: {
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 15,
  },
  buttonLabelLarge: {
    fontFamily: theme.fonts.bodyBold,
    fontSize: 17,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colours.surface,
  },

  // Text fields
  field: {
    gap: 6,
  },
  fieldLabel: {
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 15,
    color: theme.colours.text,
  },
  fieldHint: {
    fontFamily: theme.fonts.body,
    fontSize: 14,
    color: theme.colours.muted,
  },
  input: {
    height: 52,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.colours.fieldBorder,
    backgroundColor: theme.colours.surface,
    fontFamily: theme.fonts.body,
    fontSize: 16,
    color: theme.colours.text,
    // The border shows focus, so the web's own focus ring is turned off
    ...({ outlineStyle: 'none' } as object),
  },
  inputMultiline: {
    height: 104,
    paddingVertical: 14,
    textAlignVertical: 'top',
  },
  // Thicker as well as bluer; the padding makes up for it so the text doesn't move
  inputFocused: {
    borderWidth: 2,
    paddingHorizontal: 13,
    borderColor: theme.colours.link,
  },
  inputRow: {
    justifyContent: 'center',
  },
  /** Room for a button inside the end of the field */
  inputWithTrailing: {
    paddingRight: 74,
  },
  inputTrailing: {
    position: 'absolute',
    right: 4,
  },
  inputButton: {
    width: 66,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputButtonLabel: {
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 15,
    color: theme.colours.link,
  },

  // Search field
  searchField: {
    flex: 1,
    minWidth: 0,
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingLeft: 16,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: theme.colours.border,
    backgroundColor: theme.colours.surface,
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    height: 48,
    padding: 0,
    fontFamily: theme.fonts.body,
    fontSize: 16,
    color: theme.colours.text,
    ...({ outlineStyle: 'none' } as object),
  },
  searchClear: {
    width: 44,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Segmented control
  segmentTrack: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: 25,
    backgroundColor: theme.colours.segmentTrack,
  },
  segment: {
    flex: 1,
    minHeight: 44,
    paddingHorizontal: 8,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Five don't fit a phone unless each is as wide as its label
  segmentFitted: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 'auto',
    paddingHorizontal: 5,
  },
  segmentSelected: {
    backgroundColor: theme.colours.segmentSelected,
  },
  segmentLabel: {
    fontFamily: theme.fonts.bodySemiBold,
    fontSize: 15,
    color: theme.colours.text,
    textAlign: 'center',
  },

  segmentTrackEvent: {
    backgroundColor: eventColours.segmentTrack,
  },
  segmentSelectedEvent: {
    backgroundColor: eventColours.button,
  },
  segmentLabelEvent: {
    color: eventColours.text,
  },
  segmentLabelSelectedEvent: {
    color: eventColours.background,
  },

  // Progress ring
  progressRing: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressRingDrawing: {
    position: 'absolute',
    inset: 0,
  },

  // Loading, error and empty
  stateContainer: {
    flex: 1,
    minHeight: 240,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 24,
  },
  stateTitle: {
    fontFamily: theme.fonts.heading,
    fontSize: 24,
    letterSpacing: -0.5,
    color: theme.colours.text,
    textAlign: 'center',
  },
  stateMessage: {
    fontFamily: theme.fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: theme.colours.muted,
    textAlign: 'center',
    maxWidth: 360,
  },

  // Toasts
  toastHost: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 96,
    alignItems: 'center',
    gap: 8,
    pointerEvents: 'none',
  },
  toast: {
    maxWidth: 420,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: theme.colours.text,
  },
  toastDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colours.primarySoft,
  },
  toastDotError: {
    backgroundColor: theme.colours.error,
  },
  toastLabel: {
    flexShrink: 1,
    fontFamily: theme.fonts.bodyMedium,
    fontSize: 15,
    color: theme.colours.background,
  },

  // Asking before deleting something
  question: {
    gap: 10,
  },
  questionText: {
    fontFamily: theme.fonts.body,
    fontSize: 15,
    lineHeight: 21,
    color: theme.colours.text,
  },
})
