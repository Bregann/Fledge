// Metro picks index.native.ts / index.web.ts; this declaration is what TypeScript sees
import { PhotoFiles } from '@/interfaces/PhotoFiles'
import { PhotoPicker } from '@/interfaces/PhotoPicker'

export declare const createPhotoFiles: (_username: string) => PhotoFiles
export declare const photoPicker: PhotoPicker
/** What goes in a form to send a photo made by preparePhoto */
export declare const readUpload: (_uri: string) => Promise<Blob>
