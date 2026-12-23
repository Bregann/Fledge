import { ImageManipulator, SaveFormat } from 'expo-image-manipulator'

/** What the server keeps, so there's nothing to gain by sending more */
const LONGEST_SIDE = 1600

/**
 * Makes a photo small enough to send from a hide with one bar of signal, and gives the new one's address. Drawing it again also
 * turns it the right way up and drops where it was taken. Rejects for a file that isn't a photo
 */
export const preparePhoto = async (uri: string): Promise<string> => {
  const original = await ImageManipulator.manipulate(uri).renderAsync()
  const { width, height } = original
  const isTooBig = Math.max(width, height) > LONGEST_SIDE
  const size = width > height ? { width: LONGEST_SIDE } : { height: LONGEST_SIDE }
  const image = isTooBig ? await ImageManipulator.manipulate(original).resize(size).renderAsync() : original
  const saved = await image.saveAsync({ compress: 0.85, format: SaveFormat.JPEG })

  return saved.uri
}
