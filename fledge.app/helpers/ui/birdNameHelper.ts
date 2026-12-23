/** "Mute swan" from "mute-swan", for when the real name isn't on this device yet */
export const nameFromCode = (code: string): string => {
  const words = code.replaceAll('-', ' ')
  return words.charAt(0).toUpperCase() + words.slice(1)
}
