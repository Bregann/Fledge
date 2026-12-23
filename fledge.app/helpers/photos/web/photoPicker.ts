import { choosePhoto } from '@/helpers/photos/choosePhoto'
import { PhotoPicker } from '@/interfaces/PhotoPicker'

export const photoPicker: PhotoPicker = {
  canTake: false,
  take: async () => null,
  choose: choosePhoto,
}
