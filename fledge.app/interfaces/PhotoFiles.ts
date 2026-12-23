/** One account's photos that are on this device until they've been sent, each named by the photo's id */
export interface PhotoFiles {
  /** Copies one in, from an address made by preparePhoto */
  save: (_id: string, _uri: string) => Promise<void>
  /** An address to show it from, or null if it isn't here */
  getUri: (_id: string) => Promise<string | null>
  /** What goes in a form to send it, or null if it isn't here */
  getUpload: (_id: string) => Promise<Blob | null>
  remove: (_id: string) => Promise<void>
  /** Clears out what nothing needs any more, such as the photos of a deleted trip */
  keepOnly: (_ids: string[]) => Promise<void>
}
