import { PhotoFiles } from '@/interfaces/PhotoFiles'
import { Directory, File, Paths } from 'expo-file-system'

/** In the app's own folder, where Android doesn't clear things out to save space */
export const createPhotoFiles = (username: string): PhotoFiles => {
  const folder = new Directory(Paths.document, 'photos', username)
  const find = (id: string) => new File(folder, `${id}.jpg`)

  return {
    save: async (id, uri) => {
      folder.create({ intermediates: true, idempotent: true })
      await new File(uri).copy(find(id))
    },
    getUri: async (id) => find(id).exists ? find(id).uri : null,
    // React Native's forms take a file's address and read it as it's sent
    getUpload: async (id) => find(id).exists ? { uri: find(id).uri, name: `${id}.jpg`, type: 'image/jpeg' } as unknown as Blob : null,
    remove: async (id) => {
      if (find(id).exists) {
        find(id).delete()
      }
    },
    keepOnly: async (ids) => {
      if (folder.exists) {
        folder.list().filter((file) => !ids.includes(file.name.replace('.jpg', ''))).forEach((file) => file.delete())
      }
    },
  }
}
